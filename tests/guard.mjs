// 私人資料檢查本身的測試
import fs from 'fs'; import path from 'path';
import { scanText, scanDir } from '../scripts/check-private.mjs';
import { ROOT, assembleFull } from '../scripts/assemble.mjs';
let pass = 0, fail = 0; const ck = (n, ok, i = '') => { ok ? pass++ : fail++; console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || !i ? '' : '  → ' + i)); };
ck('個人星盤位置的描述會被找出', scanText('說明：某人。' + '均大的' + '太陽在天秤座，很重要。').some(h => h.includes('星盤')));
ck('「你的某行星在某宮」這類句子會被找出', scanText('你的' + '上升落在第七宮').length > 0);
ck('一般知識文字不會誤判', scanText('太陽在天秤座時，白天與黑夜接近等長。濕婆是三大主神之一。').length === 0);
ck('星盤原始資料欄位會被找出', scanText('{"jd' + '_ut": 1}').length > 0 && scanText('{"nat' + 'al": {"x":1}}').length > 0);
ck('沒填回的私人資料標記在公開檔案中會被找出', scanText('a /*@@PRIVATE:X.001@@*/ b').length > 0);
ck('原始碼模式允許私人資料標記', scanText('a /*@@PRIVATE:X.001@@*/ b', { allowPlaceholders: true }).length === 0);
ck('公開版 public/ 沒有私人資料', scanDir(path.join(ROOT, 'public')).length === 0);
ck('倉庫原始碼沒有私人資料', scanDir(path.join(ROOT, 'src'), { allowPlaceholders: true }).length === 0);
if (fs.existsSync(path.join(ROOT, 'private/tokens.json'))) {
  const hits = scanText(assembleFull());
  ck('本機完整版（含私人資料）會被檢查擋下，證明檢查有效（' + hits.length + ' 處）', hits.length > 20 && hits.some(h => h.includes('私人字串')) && hits.some(h => h.includes('星盤')));
} else console.log('SKIP 沒有 private/（CI 環境），略過完整版檢查');
console.log(`\n${fail} fail / ${pass + fail}`); process.exit(fail ? 1 : 0);
