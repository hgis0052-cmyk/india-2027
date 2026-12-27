// npm run build        → dist/：可公開部署的版本（目前是準備中頁面，私人資料接上雲端後才放完整 App）
// npm run build:full   → build-private/index.html：完整版，含私人資料，只在本機，不部署
import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
import { ROOT, assembleFull } from './assemble.mjs';
import { scanDir } from './check-private.mjs';
const full = process.argv.includes('--full');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
if (full) {
  const html = assembleFull(); const out = path.join(ROOT, 'build-private');
  fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'index.html'), html);
  const ref = path.join(ROOT, 'private/legacy-sha256.txt');
  const h = sha(html); console.log('完整版：build-private/index.html', Buffer.byteLength(html), 'bytes', 'SHA-256', h.slice(0, 16));
  if (process.argv.includes('--verify')) {
    const want = fs.readFileSync(ref, 'utf8').split(/\s+/)[0];
    if (h !== want) { console.error('與舊版不一致！預期', want.slice(0, 16)); process.exit(1); }
    console.log('與舊版（V9.0-b1）逐位元組相同');
  }
} else {
  const out = path.join(ROOT, 'dist'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  fs.cpSync(path.join(ROOT, 'public'), out, { recursive: true });
  const found = scanDir(out);
  if (found.length) { console.error('公開版含私人資料，停止建置：'); found.forEach(f => console.error(' -', f)); process.exit(1); }
  console.log('公開版：dist/（' + fs.readdirSync(out).length + ' 個檔案），私人資料檢查通過');
}
