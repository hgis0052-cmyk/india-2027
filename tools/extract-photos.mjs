// 把舊版離線檔裡內建的景點照片（V85_EMB，Wikimedia Commons 授權照片）拆成 public/photos/<名稱>.webp。
// App 找不到內嵌照片時會讀 photos/<名稱>.webp，所以放上網站後新網址就看得到照片。
// 照片的作者與授權在 App 的「照片來源」頁（V85_PH），這裡另外產生 public/photos/CREDITS.md。
// 用法：node tools/extract-photos.mjs <JunDa_ZiDa_INDIA_2027_V9.0_b1.html>
import fs from 'fs'; import path from 'path'; import vm from 'vm';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const html = fs.readFileSync(process.argv[2], 'utf8');
const m = /<script>var V85_EMB=([\s\S]*?)<\/script>\n/.exec(html);
if (!m) { console.error('找不到內嵌照片'); process.exit(1); }
const emb = JSON.parse(m[1].trim().replace(/;$/, ''));
const out = path.join(ROOT, 'public/photos'); fs.mkdirSync(out, { recursive: true });
let n = 0, bytes = 0;
for (const [k, v] of Object.entries(emb)) {
  if (!/^[a-z0-9-]{1,60}$/.test(k)) throw new Error('名稱不合規則：' + k);
  const mm = /^data:image\/webp;base64,([A-Za-z0-9+/=]+)$/.exec(v); if (!mm) throw new Error('不是 webp：' + k);
  const buf = Buffer.from(mm[1], 'base64'); fs.writeFileSync(path.join(out, k + '.webp'), buf); n++; bytes += buf.length;
}
// 照片來源：從公開的 App 程式取出 V85_PH
const src = fs.readdirSync(path.join(ROOT, 'src/app/modules')).map(f => fs.readFileSync(path.join(ROOT, 'src/app/modules', f), 'utf8')).join('\n')
  + fs.readdirSync(path.join(ROOT, 'src/app/base')).map(f => fs.readFileSync(path.join(ROOT, 'src/app/base', f), 'utf8')).join('\n');
const i = src.indexOf('const V85_PH='); const j = src.indexOf('};', i);
const PH = vm.runInNewContext('(' + src.slice(i + 13, j + 1) + ')');
const missing = Object.keys(emb).filter(k => !PH[k]);
if (missing.length) throw new Error('沒有來源資料：' + missing.join(','));
const lines = ['# 內建景點照片的來源與授權', '', '這些照片來自 Wikimedia Commons，依各自的授權使用（已縮小並轉成 WebP）。App 內「照片來源」頁也列出同樣的資料。', '',
  '| 檔案 | 名稱 | 作者 | 授權 | 來源 |', '|---|---|---|---|---|'];
for (const k of Object.keys(emb).sort()) { const p = PH[k]; lines.push(`| ${k}.webp | ${p[0]} | ${String(p[2]).replace(/\|/g, '/')} | ${p[4] ? `[${p[3]}](${p[4]})` : p[3]} | [Wikimedia Commons](${p[5]}) |`); }
fs.writeFileSync(path.join(out, 'CREDITS.md'), lines.join('\n') + '\n');
console.log(`已輸出 ${n} 張照片（${(bytes / 1048576).toFixed(2)} MB）與 CREDITS.md`);
