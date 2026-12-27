// 資料庫權限與同步規則測試：在本機 PostgreSQL（PGlite）上套用 supabase/migrations，模擬兩個帳號、陌生帳號與未登入。
import fs from 'fs'; import path from 'path';
import { PGlite } from '@electric-sql/pglite';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const db = new PGlite();
let pass = 0, fail = 0;
const ck = (name, ok, info = '') => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || !info ? '' : '  → ' + String(info).slice(0, 300))); };
const sqlFile = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
await db.exec(sqlFile('tests/db/supabase-shim.sql'));
for (const f of fs.readdirSync(path.join(ROOT, 'supabase/migrations')).sort()) await db.exec(sqlFile('supabase/migrations/' + f));
const ids = {};
for (const [k, e] of [['jun', 'jun@example.com'], ['zi', 'zi@example.com'], ['x', 'stranger@example.com']]) ids[k] = (await db.query('insert into auth.users (email) values ($1) returning id', [e])).rows[0].id;
const boot = (await db.query("select public.bootstrap_trip('JUN@example.com','zi@example.com', true) as r")).rows[0].r;
const S = { jun: boot.jun_space, zi: boot.zi_space, shared: boot.shared_space };
async function as(who) { await db.exec('reset role'); if (who === 'postgres') return; if (who === 'anon') { await db.exec("set role anon; select set_config('request.jwt.claim.sub','',false)"); return; } await db.exec('set role authenticated'); await db.query("select set_config('request.jwt.claim.sub',$1,false)", [ids[who]]); }
async function q(who, sql, params = []) { await as(who); try { const r = await db.query(sql, params); return { rows: r.rows, n: r.affectedRows ?? r.rows.length }; } catch (e) { return { err: e.message }; } finally { await db.exec('reset role'); } }
const save = (who, space, col, key, data, base, del = false) => q(who, 'select public.save_record($1,$2,$3,$4::jsonb,$5,$6,$7) as r', [space, col, key, JSON.stringify(data), base, 'dev-' + who, del]).then(x => x.err ? x : x.rows[0].r);

// A. 未登入
for (const t of ['profiles', 'spaces', 'space_members', 'records', 'record_history', 'conflicts', 'files', 'backups', 'migration_runs', 'app_versions']) {
  const r = await q('anon', `select count(*)::int as n from public.${t}`);
  ck(`A 未登入讀 ${t}：被拒絕`, !!r.err || r.rows[0].n === 0, JSON.stringify(r));
}
let r = await save('anon', S.shared, 'expense', 'e1', { a: 1 }, 0);
ck('A 未登入呼叫 save_record：被拒絕', !!r.err, JSON.stringify(r));
r = await q('anon', "insert into storage.objects (bucket_id,name) values ('private-files',$1)", [S.shared + '/f/x.jpg']);
ck('A 未登入上傳私人檔案：被拒絕', !!r.err, JSON.stringify(r));
// B. 初始化
ck('B 初始化建立 3 個空間、2 份身分', (await q('postgres', 'select count(*)::int n from spaces')).rows[0].n === 3 && (await q('postgres', 'select count(*)::int n from profiles')).rows[0].n === 2);
await q('postgres', "select public.bootstrap_trip('jun@example.com','zi@example.com', true)");
ck('B 初始化重複執行不會重複建立', (await q('postgres', 'select count(*)::int n from space_members')).rows[0].n === 4);
r = await q('jun', "select public.bootstrap_trip('jun@example.com','zi@example.com', true)");
ck('B 登入者不能執行初始化', !!r.err, JSON.stringify(r));
// C. 私人與共同空間
r = await save('jun', S.jun, 'journal', '2027-03-02', { text: '均大的日誌' }, 0);
ck('C 均大寫入自己的私人空間：成功', r.status === 'created' && r.version === 1, JSON.stringify(r));
r = await q('zi', 'select count(*)::int n from records where space_id=$1', [S.jun]);
ck('C 姿大讀不到均大的私人空間', r.rows && r.rows[0].n === 0, JSON.stringify(r));
r = await save('zi', S.jun, 'journal', '2027-03-03', { text: 'x' }, 0);
ck('C 姿大寫不進均大的私人空間', !!r.err, JSON.stringify(r));
r = await save('x', S.shared, 'expense', 'e9', { a: 1 }, 0);
ck('C 有帳號但不在空間裡的人：寫入被拒絕', !!r.err, JSON.stringify(r));
r = await q('x', 'select count(*)::int n from records');
ck('C 有帳號但不在空間裡的人：讀不到任何紀錄', r.rows && r.rows[0].n === 0, JSON.stringify(r));
r = await q('x', 'select count(*)::int n from profiles');
ck('C 不在空間裡的人：看不到兩人的身分資料', r.rows && r.rows[0].n === 0, JSON.stringify(r));
r = await save('zi', S.shared, 'expense', 'e1', { name: '午餐', twd: 190 }, 0);
ck('C 姿大寫入共同空間：成功', r.status === 'created', JSON.stringify(r));
r = await q('jun', 'select data from records where space_id=$1 and record_key=$2', [S.shared, 'e1']);
ck('C 均大讀得到共同空間的花費', r.rows && r.rows[0] && r.rows[0].data.name === '午餐', JSON.stringify(r));
// D. 版本與衝突
r = await save('jun', S.shared, 'expense', 'e1', { name: '午餐', twd: 200 }, 1);
ck('D 帶正確版本號修改：版本變 2', r.status === 'saved' && r.version === 2, JSON.stringify(r));
r = await q('jun', 'select h.version, h.data from record_history h join records x on x.id=h.record_id where x.record_key=$1', ['e1']);
ck('D 舊版本存進歷史', r.rows && r.rows.length === 1 && r.rows[0].version === 1 && r.rows[0].data.twd === 190, JSON.stringify(r));
r = await save('jun', S.shared, 'expense', 'e1', { name: '午餐', twd: 200 }, 1);
ck('D 同一筆修改重送：不重複、回報相同', r.status === 'same' && r.version === 2, JSON.stringify(r));
r = await save('zi', S.shared, 'expense', 'e1', { name: '午餐（姿大改）', twd: 210 }, 1);
ck('D 拿舊版本號修改（雲端較新）：不覆蓋、回報衝突', r.status === 'conflict' && r.version === 2, JSON.stringify(r));
r = await q('zi', 'select data, version from records where record_key=$1', ['e1']);
ck('D 衝突時雲端資料維持較新的版本', r.rows[0].data.twd === 200 && r.rows[0].version === 2, JSON.stringify(r));
r = await q('jun', 'select id, local_data, remote_data from conflicts where resolved_at is null');
ck('D 兩個版本都保留在衝突區，兩人都看得到', r.rows && r.rows.length === 1 && r.rows[0].local_data.twd === 210 && r.rows[0].remote_data.twd === 200, JSON.stringify(r));
const cid = r.rows[0].id;
r = await q('x', 'select public.resolve_conflict($1,$2)', [cid, 'mine']);
ck('D 不在空間裡的人不能處理衝突', !!r.err, JSON.stringify(r));
r = await q('zi', 'select public.resolve_conflict($1,$2,$3) r', [cid, 'both', 'dev-zi']);
ck('D 選「兩個都保留」：多一筆紀錄', r.rows && r.rows[0].r.status === 'resolved', JSON.stringify(r));
r = await q('jun', "select count(*)::int n from records where collection='expense' and space_id=$1", [S.shared]);
ck('D 兩個版本都成為正式紀錄', r.rows[0].n === 2, JSON.stringify(r));
r = await q('zi', 'select public.resolve_conflict($1,$2) r', [cid, 'mine']);
ck('D 已處理的衝突不會被處理第二次', r.rows && r.rows[0].r.status === 'already', JSON.stringify(r));
await save('jun', S.shared, 'note', 'd01', { t: 'A' }, 0);
await save('jun', S.shared, 'note', 'd01', { t: 'B' }, 1);
await save('zi', S.shared, 'note', 'd01', { t: 'C' }, 1);
const c2 = (await q('zi', "select c.id from conflicts c join records x on x.id=c.record_id where x.record_key='d01' and c.resolved_at is null")).rows[0].id;
r = await q('zi', 'select public.resolve_conflict($1,$2) r', [c2, 'mine']);
r = await q('zi', "select data, version from records where record_key='d01'");
ck('D 選「保留我的」：雲端改成這台裝置的版本，較新版本進歷史', r.rows[0].data.t === 'C' && r.rows[0].version === 3, JSON.stringify(r));
// E. 前端不能直接改表或刪除
r = await q('jun', "insert into records (space_id,collection,record_key,data,updated_by) values ($1,'expense','zz','{}'::jsonb,$2)", [S.shared, ids.jun]);
ck('E 直接新增紀錄：被拒絕', !!r.err, JSON.stringify(r));
r = await q('jun', "update records set data='{}'::jsonb where space_id=$1", [S.shared]);
ck('E 直接修改紀錄：被拒絕', !!r.err || r.n === 0, JSON.stringify(r));
r = await q('jun', 'delete from records where space_id=$1', [S.shared]);
ck('E 直接刪除紀錄：被拒絕', !!r.err || r.n === 0, JSON.stringify(r));
r = await q('jun', 'delete from record_history');
ck('E 刪除歷史：被拒絕', !!r.err || r.n === 0, JSON.stringify(r));
r = await q('jun', 'update profiles set is_admin=true');
ck('E 自己改管理員身分：被拒絕', !!r.err || r.n === 0, JSON.stringify(r));
ck('E 資料仍在', (await q('postgres', 'select count(*)::int n from records')).rows[0].n >= 4);
// F. 刪除只是標記，可以復原
r = await save('jun', S.shared, 'expense', 'e1', { name: '午餐', twd: 200 }, 2, true);
ck('F 刪除：只加上刪除標記', r.status === 'saved', JSON.stringify(r));
r = await q('jun', "select id, deleted_at, version from records where record_key='e1'");
ck('F 紀錄還在，標記為已刪除', r.rows[0].deleted_at !== null, JSON.stringify(r));
const rid = r.rows[0].id;
r = await q('jun', 'select public.restore_version($1,$2) r', [rid, 2]);
r = await q('jun', "select deleted_at, data, version from records where record_key='e1'");
ck('F 回到第 2 版：刪除標記取消、資料回來', r.rows[0].deleted_at === null && r.rows[0].data.twd === 200 && r.rows[0].version === 4, JSON.stringify(r));
r = await q('zi', 'select public.restore_version($1,$2) r', [rid, 99]);
ck('F 不存在的版本：拒絕', !!r.err, JSON.stringify(r));
// G. 管理內容只有管理員能改
await q('postgres', "update profiles set is_admin=false where person='zi'");
r = await save('zi', S.shared, 'content:attraction', 'taj', { zh: '泰姬瑪哈陵' }, 0);
ck('G 非管理員修改管理內容：被拒絕', !!r.err, JSON.stringify(r));
r = await save('jun', S.shared, 'content:attraction', 'taj', { zh: '泰姬瑪哈陵' }, 0);
ck('G 管理員修改管理內容：成功', r.status === 'created', JSON.stringify(r));
await q('postgres', "update profiles set is_admin=true where person='zi'");
// H. 同步序號
const s1 = (await q('jun', "select max(seq)::int m from records where space_id=$1", [S.shared])).rows[0].m;
await save('zi', S.shared, 'expense', 'e5', { twd: 1 }, 0);
r = await q('jun', 'select record_key from records where space_id=$1 and seq>$2 order by seq', [S.shared, s1]);
ck('H 依序號只下載新變更', r.rows.length === 1 && r.rows[0].record_key === 'e5', JSON.stringify(r));
// I. 私人檔案
const fid = (await q('postgres', 'select gen_random_uuid() id')).rows[0].id;
const sha = 'a'.repeat(64);
r = await q('jun', "insert into files (id,space_id,kind,path,filename,size,sha256) values ($1,$2,'ticket',$3,'t.pdf',10,$4)", [fid, S.jun, S.jun + '/' + fid + '/t.pdf', sha]);
ck('I 在自己的空間登記檔案：成功', !r.err, JSON.stringify(r));
const fid2 = (await q('postgres', 'select gen_random_uuid() id')).rows[0].id;
r = await q('jun', "insert into files (id,space_id,kind,path,filename,size,sha256) values ($1,$2,'ticket',$3,'t.pdf',10,$4)", [fid2, S.jun, S.zi + '/' + fid2 + '/t.pdf', sha]);
ck('I 路徑指到別人的空間：被拒絕', !!r.err, JSON.stringify(r));
r = await q('zi', "insert into files (id,space_id,kind,path,filename,size,sha256) values ($1,$2,'ticket',$3,'t.pdf',10,$4)", [fid2, S.jun, S.jun + '/' + fid2 + '/t.pdf', sha]);
ck('I 登記到別人的私人空間：被拒絕', !!r.err, JSON.stringify(r));
r = await q('zi', 'select count(*)::int n from files');
ck('I 姿大看不到均大私人空間的檔案', r.rows[0].n === 0, JSON.stringify(r));
r = await q('jun', 'delete from files');
ck('I 直接刪除檔案紀錄：被拒絕', !!r.err || r.n === 0, JSON.stringify(r));
r = await q('jun', 'select public.set_file_deleted($1,true) r', [fid]);
ck('I 刪除檔案只是標記', r.rows && r.rows[0].r.status === 'deleted' && (await q('jun', 'select count(*)::int n from files')).rows[0].n === 1, JSON.stringify(r));
r = await q('jun', "insert into storage.objects (bucket_id,name) values ('private-files',$1)", [S.jun + '/' + fid + '/t.pdf']);
ck('I 上傳到自己空間的資料夾：成功', !r.err, JSON.stringify(r));
r = await q('zi', "insert into storage.objects (bucket_id,name) values ('private-files',$1)", [S.jun + '/x/y.pdf']);
ck('I 上傳到別人私人空間的資料夾：被拒絕', !!r.err, JSON.stringify(r));
r = await q('zi', "insert into storage.objects (bucket_id,name) values ('private-files','not-a-uuid/y.pdf')");
ck('I 不合規則的路徑：被拒絕', !!r.err, JSON.stringify(r));
r = await q('zi', "select count(*)::int n from storage.objects where bucket_id='private-files'");
ck('I 姿大讀不到均大的私人檔案', r.rows[0].n === 0, JSON.stringify(r));
r = await q('anon', "select count(*)::int n from storage.objects");
ck('I 未登入讀不到任何檔案', r.err || r.rows[0].n === 0, JSON.stringify(r));
r = await q('jun', "update storage.objects set name='x'");
ck('I 不能覆蓋或改名已上傳的檔案', !!r.err || r.n === 0, JSON.stringify(r));
r = await q('jun', 'delete from storage.objects');
ck('I 不能刪除已上傳的檔案', !!r.err || r.n === 0, JSON.stringify(r));
// J. 不會連帶刪除
r = await q('postgres', 'delete from auth.users where id=$1', [ids.jun]);
ck('J 刪除帳號不會連帶刪掉紀錄（被擋下）', !!r.err, JSON.stringify(r));
r = await q('postgres', 'delete from spaces');
ck('J 刪除空間不會連帶刪掉紀錄（被擋下）', !!r.err, JSON.stringify(r));
// K. 搬家紀錄
r = await q('zi', "insert into migration_runs (export_id, owner, stage) values ('m1','zi','preview')");
ck('K 寫入自己的搬家紀錄：成功', !r.err, JSON.stringify(r));
r = await q('zi', "insert into migration_runs (user_id, export_id) values ($1,'m2')", [ids.jun]);
ck('K 冒用別人名義寫搬家紀錄：被拒絕', !!r.err, JSON.stringify(r));
// L. 合併版 setup-all.sql 可以一次執行
const db2 = new PGlite(); await db2.exec(sqlFile('tests/db/supabase-shim.sql'));
try { await db2.exec(sqlFile('supabase/setup-all.sql')); const n = (await db2.query("select count(*)::int n from information_schema.tables where table_schema='public'")).rows[0].n; ck('L supabase/setup-all.sql 一次執行成功（' + n + ' 張表）', n === 10, n); }
catch (e) { ck('L supabase/setup-all.sql 一次執行成功', false, e.message); }
console.log(`\n${fail} fail / ${pass + fail}`);
process.exit(fail ? 1 : 0);
