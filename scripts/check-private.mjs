// 私人資料檢查：在要公開或要進 Git 的檔案裡找出生資料、星盤位置、航班號、已付金額、住宿名稱。
// 比對用的是加了密鑰的雜湊（HMAC-SHA256，scripts/private-hashes.json）。沒有密鑰就無法從雜湊猜回原文，
// 所以這份清單可以放在公開倉庫。密鑰只在本機 private/check-key.txt 與 Vercel 的 PRIVATE_CHECK_KEY。
// 沒有密鑰的環境（例如 GitHub CI）會略過私人字串比對，其餘檢查照常執行。
import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
const HERE = path.dirname(new URL(import.meta.url).pathname);
const KEY = (process.env.PRIVATE_CHECK_KEY || (fs.existsSync(path.join(HERE, '../private/check-key.txt')) ? fs.readFileSync(path.join(HERE, '../private/check-key.txt'), 'utf8') : '')).trim();
const HASHES = new Set(JSON.parse(fs.readFileSync(path.join(HERE, 'private-hashes.json'), 'utf8')).hmac || []);
export const hasKey = !!KEY;
const sha = s => crypto.createHmac('sha256', KEY).update(s).digest('hex');
const CAND = [/(?:19|20)\d\d\/\d{1,2}\/\d{1,2}/g, /\b[A-Z]{2} ?\d{3,4}\b/g, /\d{1,3}(?:,\d{3})+|\b\d{4,6}\b/g];
const NATAL = new RegExp('(均大|姿大|你的|妳的)[^。\\n"\']{0,10}(太陽|月亮|水星|金星|火星|木星|土星|天王星|海王星|冥王星|上升|天頂|北交點|南交點|命主星|羅喉|計都)[^。\\n"\']{0,8}(牡羊|金牛|雙子|巨蟹|獅子|處女|天秤|天蠍|射手|摩羯|水瓶|雙魚|第[一二三四五六七八九十]+宮|[0-9]+宮)');
const STRUCT = [[/"jd_ut"\s*:/, '星盤原始資料（jd_ut）'], [/"natal"\s*:\s*\{/, '本命盤資料（natal）'], [/@@PRIVATE\??:|@@TOKEN:/, '未組裝的私人資料標記']];
const norm = s => s.replace(/ /g, '');
export function scanText(text, opts = {}) {
  const hits = [];
  if (KEY) for (const rx of CAND) for (const m of text.matchAll(rx)) { if (HASHES.has(sha(norm(m[0])))) hits.push('私人字串（' + m[0].length + ' 字元）在第 ' + (text.slice(0, m.index).split('\n').length) + ' 行'); }
  for (const t of opts.longTokens || []) if (t && text.includes(t)) hits.push('私人句子');
  const n = text.match(NATAL); if (n) hits.push('個人星盤位置的描述');
  for (const [rx, label] of STRUCT) if (!(opts.allowPlaceholders && /@@/.test(rx.source)) && rx.test(text)) hits.push(label);
  return hits;
}
const TEXT = /\.(html?|js|mjs|cjs|json|css|txt|md|svg|webmanifest|map|py|sh|ya?ml)$/i;
export function scanDir(dir, opts = {}) {
  const out = [];
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => { const p = path.join(d, e.name); if (e.isDirectory()) { if (!/^(node_modules|private|build-private|\.git)$/.test(e.name)) walk(p); } else if (TEXT.test(e.name)) scanText(fs.readFileSync(p, 'utf8'), opts).forEach(h => out.push(path.relative(dir, p) + '：' + h)); });
  walk(dir); return out;
}
if (process.argv[1] && process.argv[1].endsWith('check-private.mjs')) {
  const dir = path.resolve(process.argv[2] || '.'); const src = process.argv.includes('--source');
  const found = scanDir(dir, { allowPlaceholders: src });
  if (found.length) { console.error('發現私人資料：'); found.slice(0, 50).forEach(f => console.error(' -', f)); process.exit(1); }
  console.log('私人資料檢查通過：' + (path.relative(process.cwd(), dir) || '.') + (src ? '（原始碼，允許私人資料標記）' : '') + (KEY ? '' : '（沒有密鑰，略過私人字串比對）'));
}
