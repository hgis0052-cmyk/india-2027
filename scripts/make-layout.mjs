// 由 private/ 與舊版 V9.0-b1 離線檔，產生 src/app/private-layout.json：
//   length：每段私人內容在舊版檔案裡的長度（UTF-16 字元數）
//   at：每段私人內容在舊版檔案 <script> 內的位置
//   legacySha：舊版頁面（去掉內嵌照片後）的 SHA-256
// 不含內容本身。App 用它從舊版離線檔切出私人內容並上傳到資料庫（災難復原用）。
// 有了位置表，匯入不再依賴公開程式維持原樣，App 可以繼續修改。
// 這個檔案在 2026-12-28 依 V9.0-b1 產生後就固定，之後不要重新產生。
// 用法：node scripts/make-layout.mjs <JunDa_ZiDa_INDIA_2027_V9.0_b1.html>
import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
import { ROOT } from './assemble.mjs';
const P = path.join(ROOT, 'private');
const tokens = JSON.parse(fs.readFileSync(path.join(P, 'tokens.json'), 'utf8'));
const code = {};
for (const f of fs.readdirSync(path.join(P, 'statements'))) code[f.replace(/\.js$/, '')] = fs.readFileSync(path.join(P, 'statements', f), 'utf8');
const legacySha = fs.readFileSync(path.join(P, 'legacy-sha256.txt'), 'utf8').split(/\s+/)[0];
const html = fs.readFileSync(process.argv[2], 'utf8').replace(/<script>var V85_EMB=[\s\S]*?<\/script>\n/, '');
if (crypto.createHash('sha256').update(html, 'utf8').digest('hex') !== legacySha) throw new Error('這不是 V9.0-b1 離線檔');
const i = html.indexOf('<script'), j = html.indexOf('>', i) + 1, k = html.lastIndexOf('</script>');
const J = html.slice(j, k);
const order = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/app/order.json'), 'utf8'));
const pub = order.map(f => fs.readFileSync(path.join(ROOT, 'src/app', f), 'utf8')).join('');
const RE = /\/\*@@PRIVATE:([\w.]+)@@\*\/|@@TOKEN:(t\d+)@@/g;
const length = {}, at = {}; let pi = 0, ji = 0, m;
while ((m = RE.exec(pub))) {
  const seg = pub.slice(pi, m.index);
  if (J.substr(ji, seg.length) !== seg) throw new Error('公開程式已經改過，無法再對齊舊版檔案；位置表應維持 2026-12-28 產生的版本');
  ji += seg.length;
  const id = m[1] || m[2], val = m[1] ? code[id] : tokens[id];
  if (J.substr(ji, val.length) !== val) throw new Error('私人內容和舊版檔案不一致：' + id);
  if (!(id in at)) { at[id] = ji; length[id] = val.length; }
  ji += val.length; pi = RE.lastIndex;
}
if (J.slice(ji) !== pub.slice(pi)) throw new Error('結尾對不起來');
fs.writeFileSync(path.join(ROOT, 'src/app/private-layout.json'), JSON.stringify({ note: '舊版 V9.0-b1 離線檔裡每段私人內容的位置與長度（UTF-16 字元數），不含內容；2026-12-28 固定', legacySha, at, length }, null, 1) + '\n');
console.log('private-layout.json', Object.keys(at).length, '段（含位置）');
