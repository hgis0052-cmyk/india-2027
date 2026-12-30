// npm run build        → dist/：可公開部署的版本（登入外殼＋同步程式＋不含私人內容的 App；私人內容登入後從資料庫下載）
// npm run build:full   → build-private/index.html：完整版，含私人資料，只在本機，不部署
import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
import { ROOT, assembleFull } from './assemble.mjs';
import { scanDir, hasKey } from './check-private.mjs';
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
  // 公開版：登入外殼＋不含私人內容的程式（私人內容登入後才從資料庫下載）
  const out = path.join(ROOT, 'dist'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  fs.cpSync(path.join(ROOT, 'public'), out, { recursive: true });
  const tpl = fs.readFileSync(path.join(ROOT, 'src/template.html'), 'utf8');
  const TAG = '<script>@@APP@@</script>';
  if (tpl.split(TAG).length !== 2) throw new Error('template.html 需要剛好一個 ' + TAG);
  const index = tpl.replace('<head>', '<head>\n<meta name="robots" content="noindex, nofollow">\n<link rel="manifest" href="/manifest.webmanifest">\n<meta name="theme-color" content="#165B45">\n<link rel="icon" href="/icons/favicon-32.png" sizes="32x32">\n<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="default">\n<meta name="apple-mobile-web-app-title" content="INDIA 2027">')
    .replace(TAG, '<script src="/config.js"></script>\n<script src="/vendor/supabase.js"></script>\n<script src="/sync-core.js"></script>\n<script src="/sync.js"></script>\n<script src="/boot.js"></script>');
  fs.writeFileSync(path.join(out, 'index.html'), index);
  const order = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/app/order.json'), 'utf8'));
  fs.writeFileSync(path.join(out, 'app-public.txt'), order.map(f => fs.readFileSync(path.join(ROOT, 'src/app', f), 'utf8')).join(''));
  fs.copyFileSync(path.join(ROOT, 'src/app/private-layout.json'), path.join(out, 'private-layout.json'));
  for (const f of ['boot.js', 'sync-core.js', 'sync.js']) fs.copyFileSync(path.join(ROOT, 'src/boot', f), path.join(out, f));
  fs.mkdirSync(path.join(out, 'vendor'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'node_modules/@supabase/supabase-js/dist/umd/supabase.js'), path.join(out, 'vendor/supabase.js'));
  // 放大 QR Code 用的 jsQR（Apache-2.0）。檔名帶版本號，存在手機後不會每次更新都重新下載
  fs.copyFileSync(path.join(ROOT, 'node_modules/jsqr/dist/jsQR.js'), path.join(out, 'vendor/jsQR-1.4.0.js'));
  // 站內地圖用的 Leaflet（BSD-2-Clause）。同樣帶版本號，存在手機後離線也能打開地圖畫面（地圖底圖仍需要網路）
  const LF = path.join(out, 'vendor/leaflet-1.9.4'); fs.mkdirSync(path.join(LF, 'images'), { recursive: true });
  ['leaflet.js', 'leaflet.css'].forEach(f => fs.copyFileSync(path.join(ROOT, 'node_modules/leaflet/dist', f), path.join(LF, f)));
  fs.readdirSync(path.join(ROOT, 'node_modules/leaflet/dist/images')).forEach(f => fs.copyFileSync(path.join(ROOT, 'node_modules/leaflet/dist/images', f), path.join(LF, 'images', f)));
  fs.copyFileSync(path.join(ROOT, 'node_modules/leaflet/LICENSE'), path.join(LF, 'LICENSE'));
  const cfg = { url: process.env.SUPABASE_URL || '', key: process.env.SUPABASE_PUBLISHABLE_KEY || '', env: process.env.VERCEL_ENV || 'local' };
  if (cfg.key && !/^sb_publishable_|^eyJ/.test(cfg.key)) throw new Error('SUPABASE_PUBLISHABLE_KEY 看起來不是可公開金鑰，停止建置');
  if (/sb_secret_|service_role/.test(cfg.key)) throw new Error('不可以把秘密金鑰放進網頁');
  fs.writeFileSync(path.join(out, 'config.js'), 'window.JZ_CONFIG=' + JSON.stringify(cfg) + ';\n');
  // 離線：服務工作程式（sw.js）。版本號＝網站本身所有檔案的雜湊，內容一變就換版本
  const CORE = ['/index.html', '/config.js', '/vendor/supabase.js', '/sync-core.js', '/sync.js', '/boot.js', '/app-public.txt', '/private-layout.json',
    '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png', '/icons/favicon-32.png'];
  const ver = sha(Buffer.concat(CORE.map(f => fs.readFileSync(path.join(out, f))))).slice(0, 12);
  const photos = fs.existsSync(path.join(out, 'photos')) ? fs.readdirSync(path.join(out, 'photos')).filter(f => /\.(webp|jpe?g|png)$/i.test(f)).map(f => '/photos/' + f) : [];
  photos.push('/vendor/jsQR-1.4.0.js', '/vendor/leaflet-1.9.4/leaflet.js', '/vendor/leaflet-1.9.4/leaflet.css');
  fs.writeFileSync(path.join(out, 'sw.js'), fs.readFileSync(path.join(ROOT, 'src/boot/sw.js'), 'utf8')
    .replace("'__VERSION__'", JSON.stringify(ver)).replace('__CORE__', JSON.stringify(CORE)).replace('__PHOTOS__', JSON.stringify(photos)));
  const found = scanDir(out, { allowPlaceholders: true });
  if (found.length) { console.error('公開版含私人資料，停止建置：'); found.forEach(f => console.error(' -', f)); process.exit(1); }
  console.log('公開版：dist/（' + fs.readdirSync(out).length + ' 個項目，資料庫：' + (cfg.url ? cfg.env : '未設定') + '），私人資料檢查通過' + (hasKey ? '' : '（沒有密鑰，略過私人字串比對）'));
}
