// 一次性工具：把舊版單一 HTML（V9.0-b1）拆成倉庫結構，並把私人資料移到 private/（不進 Git）。
// 用法：node tools/extract-legacy.mjs <舊版 index.html> <模組資料夾> <merge.py>
import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
import * as acorn from 'acorn';
const [LEGACY, MODDIR, MERGE] = process.argv.slice(2);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const html = fs.readFileSync(LEGACY, 'utf8');
const so = html.indexOf('<script'), j = html.indexOf('>', so) + 1, k = html.lastIndexOf('</script>');
const js = html.slice(j, k);
const A = '/* ===== V8.0 第一批', B = '(function init(){';
const a = js.indexOf(A), b = js.indexOf(B);
const FILES = JSON.parse(fs.readFileSync(MERGE, 'utf8').match(/FILES=(\[[^\]]*\])/)[1].replace(/'/g, '"'));
const mods = FILES.map(f => ({ name: f, text: fs.readFileSync(path.join(MODDIR, f), 'utf8').replace(/\s+$/, '') + '\n' }));
if (mods.map(m => m.text).join('') !== js.slice(a, b)) throw new Error('模組合併結果與舊版不一致');

// 私人資料：出生資料、星盤與依星盤寫成的內容、訂位（航班、住宿、已付金額）
const PRIV = new Set(['ASTRO_LAYER','FLOW_DAYS','ASTRO','V62_ESSAYS','V62_ESSAYS_B2','V62_ESSAYS_B3','V73_DEEP','V73_DEEP_B2','V73_DEEP_B3','V73_DEEP_B4','V73_DEEP_B5','V73_DEEP_B6','V73_DEEP_B7','SOUL_BLUEPRINT','V73_SHARED_ADD','DATA']);
const PRIV_RX = new RegExp('^\\s*(?:\\(function\\(\\)\\{\\s*const E = (?:V62_ESSAYS\\w*|V73_DEEP\\w*)|Object\\.assign\\(\\s*(?:V62_ESSAYS\\w*|V73_DEEP\\w*|ASTRO_LAYER|ASTRO|FLOW_DAYS|SOUL_BLUEPRINT)\\b|(?:V62_ESSAYS\\w*|V73_DEEP\\w*|ASTRO_LAYER|FLOW_DAYS|SOUL_BLUEPRINT)\\s*(?:\\[|\\.\\w+\\s*=))');
const nameOf = n => (n.declarations && n.declarations[0] && n.declarations[0].id && n.declarations[0].id.name) || (n.id && n.id.name) || null;
const isPriv = (n, t) => { const nm = nameOf(n); return (nm && PRIV.has(nm)) || PRIV_RX.test(t); };

const statements = {}; let sid = 0;
function strip(unitName, text) {
  const ast = acorn.parse(text, { ecmaVersion: 'latest', sourceType: 'script' });
  let out = '', pos = 0;
  for (const n of ast.body) {
    const t = text.slice(n.start, n.end);
    if (!isPriv(n, t)) continue;
    const id = (nameOf(n) || 'x') + '.' + String(++sid).padStart(3, '0');
    statements[id] = t;
    out += text.slice(pos, n.start) + '/*@@PRIVATE:' + id + '@@*/'; pos = n.end;
  }
  return out + text.slice(pos);
}
// 依區段註解把基礎程式分成檔案（只在頂層敘述邊界切）
function splitBase(text, prefix) {
  const ast = acorn.parse(text, { ecmaVersion: 'latest', sourceType: 'script' });
  const starts = [];
  let prevEnd = 0;
  for (const n of ast.body) { const gap = text.slice(prevEnd, n.start); const mi = gap.search(/\/\* ={5}/); if (mi >= 0 && prevEnd > 0) starts.push(prevEnd + mi); prevEnd = n.end; }
  const pts = [0, ...starts.filter((v, i, arr) => v > 0 && (i === 0 || v - arr[i - 1] > 2000)), text.length];
  const parts = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const t = text.slice(pts[i], pts[i + 1]); if (!t) continue;
    const m = t.match(/\/\* ={5}\s*([^\n*]{0,40})/); const slug = (m && m[1] || 'part').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 28) || 'part';
    parts.push({ name: prefix + String(parts.length + 1).padStart(3, '0') + '-' + slug + '.js', text: t });
  }
  return parts;
}
const units = [...splitBase(js.slice(0, a), 'base/'), ...mods.map(m => ({ name: 'modules/' + m.name, text: m.text })), { name: 'init.js', text: js.slice(b) }];
if (units.map(u => u.text).join('') !== js) throw new Error('切分後無法還原');
for (const u of units) u.text = strip(u.name, u.text);

// 夾在公開程式裡的私人字串：出生日期、航班號、已付金額、住宿名稱
const dataStmt = Object.entries(statements).find(([id]) => id.startsWith('DATA.'));
const hotelNames = dataStmt ? [...dataStmt[1].matchAll(/\{id:"h\d+"[^}]*?\bzh:"([^"]{4,})",en:"([^"]{4,})"/g)].flatMap(m => [m[1], m[2]]).filter(n => !/候選|candidate/i.test(n)) : [];
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'private', 'extract-config.json'), 'utf8')); // 私人字串清單只放在 private/
const TOK = [...CFG.tokens, ...hotelNames].filter((v, i, s) => s.indexOf(v) === i).sort((x, y) => y.length - x.length);
const tokens = {}; let tn = 0;
for (const u of units) for (const t of TOK) {
  if (!u.text.includes(t)) continue;
  let id = Object.keys(tokens).find(x => tokens[x] === t); if (!id) { id = 't' + (++tn); tokens[id] = t; }
  u.text = u.text.split(t).join('@@TOKEN:' + id + '@@');
}
// 公開內容裡提到個人星盤位置的句子（例如某人的上升星座），整句當作私人字串
const NATAL_RX = new RegExp('(均大|姿大|你的|妳的)[^。\\n"\']{0,10}(太陽|月亮|水星|金星|火星|木星|土星|天王星|海王星|冥王星|上升|天頂|北交點|南交點|命主星|羅喉|計都)[^。\\n"\']{0,8}(牡羊|金牛|雙子|巨蟹|獅子|處女|天秤|天蠍|射手|摩羯|水瓶|雙魚|第[一二三四五六七八九十]+宮|[0-9]+宮)', 'g');
for (const u of units) {
  let m; NATAL_RX.lastIndex = 0;
  const sentences = new Set();
  while ((m = NATAL_RX.exec(u.text))) {
    const st = Math.max(u.text.lastIndexOf('。', m.index), u.text.lastIndexOf('"', m.index), u.text.lastIndexOf('\n', m.index)) + 1;
    const en = u.text.indexOf('。', m.index); if (en < 0) continue;
    sentences.add(u.text.slice(st, en + 1));
  }
  for (const t of sentences) {
    let id = Object.keys(tokens).find(x => tokens[x] === t); if (!id) { id = 't' + (++tn); tokens[id] = t; }
    u.text = u.text.split(t).join('@@TOKEN:' + id + '@@');
  }
}
// 寫出
const SRC = path.join(ROOT, 'src'), PRV = path.join(ROOT, 'private');
fs.rmSync(path.join(SRC, 'app'), { recursive: true, force: true }); fs.rmSync(path.join(PRV, 'statements'), { recursive: true, force: true });
for (const u of units) { const p = path.join(SRC, 'app', u.name); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, u.text); }
fs.writeFileSync(path.join(SRC, 'app', 'order.json'), JSON.stringify(units.map(u => u.name), null, 1) + '\n');
fs.writeFileSync(path.join(SRC, 'template.html'), html.slice(0, j) + '@@APP@@' + html.slice(k));
fs.mkdirSync(path.join(PRV, 'statements'), { recursive: true });
for (const [id, t] of Object.entries(statements)) fs.writeFileSync(path.join(PRV, 'statements', id + '.js'), t);
fs.writeFileSync(path.join(PRV, 'tokens.json'), JSON.stringify(tokens, null, 1) + '\n');
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
fs.writeFileSync(path.join(PRV, 'legacy-sha256.txt'), sha(html) + '  ' + path.basename(LEGACY) + '\n');
console.log(JSON.stringify({ units: units.length, privateStatements: Object.keys(statements).length, privateBytes: Object.values(statements).reduce((s, t) => s + Buffer.byteLength(t), 0), tokens: Object.keys(tokens).length, hotelNames: hotelNames.length, legacySha: sha(html).slice(0, 16) }));
