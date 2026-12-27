// 從 private/ 匯出星盤資料（ASTRO、ASTRO_LAYER）成 JSON，給 tools/astro-verify.py 重算比對。輸出資料夾請放在專案外。
import fs from 'fs'; import vm from 'vm'; import path from 'path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2]; if (!out) { console.error('用法：node tools/astro-export.mjs <輸出資料夾>'); process.exit(1); }
const ctx = {}; vm.createContext(ctx);
for (const f of fs.readdirSync(path.join(ROOT, 'private/statements')).filter(f => /^ASTRO(_LAYER)?\./.test(f)))
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'private/statements', f), 'utf8').replace(/^const /, 'var '), ctx);
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'astro.json'), JSON.stringify(ctx.ASTRO)); fs.writeFileSync(path.join(out, 'layer.json'), JSON.stringify(ctx.ASTRO_LAYER));
console.log('已匯出到', out);
