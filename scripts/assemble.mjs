// 把 src/ 的公開程式與 private/ 的私人資料組回完整頁面（只在本機使用，結果不進 Git、不部署）
import fs from 'fs'; import path from 'path';
export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export function readOrder() { return JSON.parse(fs.readFileSync(path.join(ROOT, 'src/app/order.json'), 'utf8')); }
export function assembleFull(privDir = path.join(ROOT, 'private')) {
  if (!fs.existsSync(path.join(privDir, 'tokens.json'))) throw new Error('找不到 private/：完整版需要私人資料，請在本機放入 private/ 資料夾（不會進 Git）');
  const tokens = JSON.parse(fs.readFileSync(path.join(privDir, 'tokens.json'), 'utf8'));
  const stmt = id => { const p = path.join(privDir, 'statements', id + '.js'); if (!fs.existsSync(p)) throw new Error('缺少私人資料：' + id); return fs.readFileSync(p, 'utf8'); };
  const js = readOrder().map(f => fs.readFileSync(path.join(ROOT, 'src/app', f), 'utf8')).join('')
    .replace(/\/\*@@PRIVATE:([\w.]+)@@\*\//g, (_, id) => stmt(id))
    // 選用的私人段落（之後新增的內容，例如靈魂專書新章）：本機有就放進去，沒有就留空
    .replace(/\/\*@@PRIVATE\?:([\w.]+)@@\*\//g, (_, id) => { const p = path.join(privDir, 'statements', id + '.js'); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : ''; })
    .replace(/@@TOKEN:(t\d+)@@/g, (_, id) => { if (!(id in tokens)) throw new Error('缺少私人字串：' + id); return tokens[id]; });
  const tpl = fs.readFileSync(path.join(ROOT, 'src/template.html'), 'utf8');
  const i = tpl.indexOf('@@APP@@'); if (i < 0 || tpl.indexOf('@@APP@@', i + 1) > 0) throw new Error('template.html 需要剛好一個 @@APP@@');
  return tpl.slice(0, i) + js + tpl.slice(i + 7);
}
