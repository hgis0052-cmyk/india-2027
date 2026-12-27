// 把 supabase/migrations 依序合成一個檔，方便貼到 Supabase 的 SQL Editor 執行
import fs from 'fs'; import path from 'path';
import { ROOT } from './assemble.mjs';
const dir = path.join(ROOT, 'supabase/migrations');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.sql')).sort();
const out = ['-- 自動產生，請勿手改。來源：' + files.join('、'), '-- 在 Supabase 後台 → SQL Editor 貼上全部內容後按 Run；只需要執行一次。', '']
  .concat(files.map(f => '-- ===== ' + f + ' =====\n' + fs.readFileSync(path.join(dir, f), 'utf8'))).join('\n');
const target = path.join(ROOT, 'supabase/setup-all.sql');
if (process.argv.includes('--check')) {
  if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== out) { console.error('supabase/setup-all.sql 不是最新的，請執行 npm run sql:bundle'); process.exit(1); }
  console.log('supabase/setup-all.sql 是最新的');
} else {
  fs.writeFileSync(target, out);
  console.log('supabase/setup-all.sql', files.length, '個遷移檔');
}
