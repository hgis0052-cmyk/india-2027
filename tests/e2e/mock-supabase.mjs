// 本機模擬 Supabase：PGlite 跑真正的 supabase/migrations（權限規則、save_record、衝突處理全部是正式的 SQL），
// 外面包一層最小的 Auth 與 PostgREST，讓瀏覽器測試能用真正的 supabase-js 連上來。只在測試使用。
// 用法：node tests/e2e/mock-supabase.mjs <port>
import http from 'http'; import fs from 'fs'; import path from 'path';
import { PGlite } from '@electric-sql/pglite';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const PORT = Number(process.argv[2] || 54329);
const db = new PGlite();
await db.exec(fs.readFileSync(path.join(ROOT, 'tests/db/supabase-shim.sql'), 'utf8'));
for (const f of fs.readdirSync(path.join(ROOT, 'supabase/migrations')).sort()) await db.exec(fs.readFileSync(path.join(ROOT, 'supabase/migrations', f), 'utf8'));
const USERS = { 'jun@example.com': 'jun-pass', 'zi@example.com': 'zi-pass', 'x@example.com': 'x-pass' };
const ID = {};
for (const e of Object.keys(USERS)) ID[e] = (await db.query("insert into auth.users (email, aud, role) values ($1,'authenticated','authenticated') returning id", [e])).rows[0].id;
await db.query("select public.bootstrap_trip('jun@example.com','zi@example.com', true)");
let lock = Promise.resolve();
const serial = fn => { const p = lock.then(fn, fn); lock = p.catch(() => {}); return p; };
const fails = {};
const blobs = new Map(); // Storage 的檔案本體（權限仍由 storage.objects 的規則決定） // 測試用：讓某個函式接下來 N 次失敗（mode: before＝沒執行就失敗；after＝執行了但回應遺失）
let calls = {};

function b64url(o) { return Buffer.from(JSON.stringify(o)).toString('base64url'); }
function token(uid, email) { const now = Math.floor(Date.now() / 1000); return b64url({ alg: 'HS256', typ: 'JWT' }) + '.' + b64url({ sub: uid, email, role: 'authenticated', aud: 'authenticated', iat: now, exp: now + 3600 }) + '.sig'; }
const ANON = new Set(); let anonEnabled = true;
function session(email, anonUid) {
  const uid = anonUid || ID[email], now = Math.floor(Date.now() / 1000);
  return { access_token: token(uid, email || ''), token_type: 'bearer', expires_in: 3600, expires_at: now + 3600, refresh_token: 'r.' + uid + '.' + now,
    user: { id: uid, aud: 'authenticated', role: 'authenticated', email: email || '', is_anonymous: !!anonUid, app_metadata: { provider: anonUid ? 'anonymous' : 'email' }, user_metadata: {}, created_at: '2026-12-27T00:00:00Z' } };
}
function who(req) {
  const a = req.headers.authorization || '';
  const t = a.replace(/^Bearer\s+/i, ''); if (t.split('.').length !== 3) return null;
  try { const p = JSON.parse(Buffer.from(t.split('.')[1], 'base64url').toString()); return p.sub && p.exp > Date.now() / 1000 ? p.sub : null; } catch (e) { return null; }
}
async function as(uid, fn) {
  return serial(async () => {
    await db.exec('reset role');
    if (uid) { await db.exec('set role authenticated'); await db.query("select set_config('request.jwt.claim.sub',$1,false)", [uid]); }
    else { await db.exec('set role anon'); await db.query("select set_config('request.jwt.claim.sub','',false)"); }
    try { return await fn(); } finally { await db.exec('reset role'); }
  });
}
const IDENT = /^[a-z_][a-z0-9_]*$/;
function parseIn(v) { // in.(a,"b c")
  const inner = v.replace(/^\(/, '').replace(/\)$/, ''); const out = []; let cur = '', q = false;
  for (const ch of inner) { if (ch === '"') { q = !q; continue; } if (ch === ',' && !q) { out.push(cur); cur = ''; continue; } cur += ch; }
  if (inner.length) out.push(cur); return out;
}
async function select(uid, table, params, single) {
  if (!IDENT.test(table)) throw Object.assign(new Error('bad table'), { code: '42P01' });
  const cols = (params.get('select') || '*').split(',').map(s => s.trim()).filter(Boolean);
  if (!cols.every(c => c === '*' || IDENT.test(c))) throw new Error('bad select');
  const where = [], args = [];
  for (const [k, v] of params) {
    if (['select', 'order', 'limit', 'offset'].includes(k)) continue;
    if (!IDENT.test(k)) throw new Error('bad column ' + k);
    const i = v.indexOf('.'), op = v.slice(0, i), val = v.slice(i + 1);
    if (op === 'eq') { args.push(val); where.push(`${k} = $${args.length}`); }
    else if (op === 'neq') { args.push(val); where.push(`${k} <> $${args.length}`); }
    else if (op === 'gt') { args.push(val); where.push(`${k} > $${args.length}`); }
    else if (op === 'gte') { args.push(val); where.push(`${k} >= $${args.length}`); }
    else if (op === 'lt') { args.push(val); where.push(`${k} < $${args.length}`); }
    else if (op === 'like') { args.push(val.replace(/\*/g, '%')); where.push(`${k} like $${args.length}`); }
    else if (op === 'in') { args.push(parseIn(val)); where.push(`${k}::text = any($${args.length}::text[])`); }
    else if (op === 'is') { where.push(`${k} is ${val === 'null' ? 'null' : val === 'true' ? 'true' : 'false'}`); }
    else throw new Error('operator not mocked: ' + op);
  }
  let sql = `select ${cols.join(',')} from public.${table}` + (where.length ? ' where ' + where.join(' and ') : '');
  const ord = params.get('order'); if (ord) { const [c, d] = ord.split('.'); if (!IDENT.test(c)) throw new Error('bad order'); sql += ` order by ${c} ${d === 'desc' ? 'desc' : 'asc'}`; }
  const lim = params.get('limit'); if (lim) sql += ' limit ' + Math.min(1000, Number(lim) | 0);
  const off = params.get('offset'); if (off) sql += ' offset ' + (Number(off) | 0);
  if (!lim) sql += ' limit 1000';
  const r = await as(uid, () => db.query(sql, args));
  return r.rows;
}
async function rpc(uid, fn, body) {
  if (!IDENT.test(fn)) throw new Error('bad fn');
  const keys = Object.keys(body || {}).filter(k => body[k] !== undefined);
  if (!keys.every(k => IDENT.test(k))) throw new Error('bad arg');
  const args = keys.map(k => { const v = body[k]; return v !== null && typeof v === 'object' ? JSON.stringify(v) : v; });
  const sql = `select public.${fn}(${keys.map((k, i) => `${k} => $${i + 1}`).join(', ')}) as r`;
  const r = await as(uid, () => db.query(sql, args));
  return r.rows[0].r;
}
function send(res, status, body, extra = {}) {
  res.writeHead(status, Object.assign({ 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': '*' }, extra));
  res.end(body === undefined ? '' : JSON.stringify(body));
}
function pgErr(e) { return { code: e.code || 'P0001', message: e.message, details: null, hint: null }; }
async function insert(uid, table, body) {
  if (!IDENT.test(table)) throw new Error('bad table');
  const rows = Array.isArray(body) ? body : [body];
  for (const row of rows) {
    const keys = Object.keys(row); if (!keys.every(k => IDENT.test(k))) throw new Error('bad column');
    await as(uid, () => db.query(`insert into public.${table} (${keys.join(',')}) values (${keys.map((_, i) => '$' + (i + 1)).join(',')})`, keys.map(k => row[k] !== null && typeof row[k] === 'object' ? JSON.stringify(row[k]) : row[k])));
  }
}
let delayGet = { ms: 0, n: 0 };
const server = http.createServer((req, res) => {
  const chunks = []; req.on('data', c => chunks.push(c)); req.on('end', async () => {
    const bin = Buffer.concat(chunks);
    const raw = bin.toString('utf8'); // 一次解碼，避免中文字被切在兩段之間
    const u = new URL(req.url, 'http://x'); const p = u.pathname;
    if (req.method === 'OPTIONS') return send(res, 204);
    let body = {}; if (!p.startsWith('/storage/')) { try { body = raw ? JSON.parse(raw) : {}; } catch (e) {} }
    try {
      // ---- 測試用控制 ----
      if (p === '/__test/sql') { const r = await serial(async () => { await db.exec('reset role'); return db.query(body.sql, body.params || []); }); return send(res, 200, r.rows); }
      if (p === '/__test/fail') { fails[body.fn] = { n: body.n || 1, mode: body.mode || 'before' }; return send(res, 200, { ok: true }); }
      if (p === '/__test/blobs') return send(res, 200, [...blobs.keys()]);
      if (p === '/__test/anon') { anonEnabled = !!body.on; return send(res, 200, { ok: true }); }
      if (p === '/__test/calls') { const c = calls; if (body.reset) calls = {}; return send(res, 200, c); }
      if (p === '/__test/ids') return send(res, 200, ID);
      if (p === '/__test/delay') { delayGet = { ms: body.ms || 0, n: body.n || 0 }; return send(res, 200, { ok: true }); }
      // ---- Auth ----
      if (p === '/auth/v1/token') {
        const g = u.searchParams.get('grant_type');
        if (g === 'password') { if (USERS[body.email] && USERS[body.email] === body.password) return send(res, 200, session(body.email)); return send(res, 400, { code: 'invalid_credentials', error: 'invalid_grant', error_description: 'Invalid login credentials', msg: 'Invalid login credentials' }); }
        if (g === 'refresh_token') { const uid = String(body.refresh_token || '').split('.')[1]; const e = Object.keys(ID).find(k => ID[k] === uid); if (ANON.has(uid)) return send(res, 200, session('', uid)); return e ? send(res, 200, session(e)) : send(res, 400, { error: 'invalid_grant', msg: 'Invalid Refresh Token' }); }
      }
      if (p === '/auth/v1/signup' && !body.email && !body.phone) { // 匿名登入
        if (!anonEnabled) return send(res, 422, { code: 'signup_disabled', error_code: 'signup_disabled', msg: 'Signups not allowed for this instance' });
        const uid = (await serial(async () => { await db.exec('reset role'); return db.query("insert into auth.users (aud, role) values ('authenticated','authenticated') returning id"); })).rows[0].id;
        ANON.add(uid); return send(res, 200, session('', uid));
      }
      if (p === '/auth/v1/logout') return send(res, 204);
      if (p === '/auth/v1/user') { const uid = who(req); const e = Object.keys(ID).find(k => ID[k] === uid); if (ANON.has(uid)) return send(res, 200, session('', uid).user); return e ? send(res, 200, session(e).user) : send(res, 401, { msg: 'invalid JWT' }); }
      // ---- PostgREST ----
      const uid = who(req);
      // ---- Storage ----
      if (p.startsWith('/storage/v1/object/')) {
        const rest = decodeURIComponent(p.slice(19)); const bucket = rest.split('/')[0]; const name = rest.slice(bucket.length + 1);
        calls['storage:' + req.method] = (calls['storage:' + req.method] || 0) + 1;
        if (req.method === 'POST' || req.method === 'PUT') {
          if (fails.storage && fails.storage.n > 0) { fails.storage.n--; return send(res, 503, { statusCode: '503', error: 'Unavailable', message: 'storage unavailable (test)' }); }
          try { await as(uid, () => db.query('insert into storage.objects (bucket_id, name, owner) values ($1,$2,$3)', [bucket, name, uid])); }
          catch (e) { if (e.code === '23505') return send(res, 400, { statusCode: '409', error: 'Duplicate', message: 'The resource already exists' }); return send(res, 400, { statusCode: '403', error: 'Unauthorized', message: 'new row violates row-level security policy' }); }
          blobs.set(bucket + '/' + name, { type: req.headers['content-type'] || 'application/octet-stream', buf: bin });
          return send(res, 200, { Key: bucket + '/' + name, Id: name });
        }
        if (req.method === 'GET') {
          const r = await as(uid, () => db.query('select 1 from storage.objects where bucket_id=$1 and name=$2', [bucket, name]));
          const b = blobs.get(bucket + '/' + name);
          if (!r.rows.length || !b) return send(res, 400, { statusCode: '404', error: 'not_found', message: 'Object not found' });
          res.writeHead(200, { 'content-type': b.type, 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }); return res.end(b.buf);
        }
      }
      if (p.startsWith('/rest/v1/') && !p.startsWith('/rest/v1/rpc/') && req.method === 'POST') {
        try { await insert(uid, p.slice(9), body); return send(res, 201); }
        catch (e) { return send(res, e.code === '23505' ? 409 : e.code === '42501' ? 403 : 400, pgErr(e)); }
      }
      if (p.startsWith('/rest/v1/rpc/')) {
        const fn = p.slice(13); calls[fn] = (calls[fn] || 0) + 1;
        const f = fails[fn];
        if (f && f.n > 0 && f.mode === 'before') { f.n--; return send(res, 503, { code: 'PGRST000', message: 'service unavailable (test)' }); }
        const r = await rpc(uid, fn, body);
        if (f && f.n > 0 && f.mode === 'after') { f.n--; return send(res, 503, { code: 'PGRST000', message: 'response lost (test)' }); }
        return send(res, 200, r);
      }
      if (p.startsWith('/rest/v1/') && req.method === 'GET') {
        if (delayGet.n > 0 && p === '/rest/v1/records') { delayGet.n--; await new Promise(r => setTimeout(r, delayGet.ms)); } // 測試：讓下載變慢，檢查下載途中的本機修改不會被蓋掉
        const rows = await select(uid, p.slice(9), u.searchParams);
        if (/vnd\.pgrst\.object/.test(req.headers.accept || '')) {
          if (rows.length !== 1) return send(res, 406, { code: 'PGRST116', details: 'The result contains ' + rows.length + ' rows', hint: null, message: 'JSON object requested, multiple (or no) rows returned' });
          return send(res, 200, rows[0]);
        }
        return send(res, 200, rows);
      }
      return send(res, 404, { message: 'not mocked: ' + req.method + ' ' + p });
    } catch (e) {
      const st = e.code === '42501' ? 403 : 400;
      return send(res, st, pgErr(e));
    }
  });
});
server.listen(PORT, '127.0.0.1', () => console.log('mock-supabase ready ' + PORT));
