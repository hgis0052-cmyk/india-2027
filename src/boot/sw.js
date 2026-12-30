/* 均大♾️姿大 INDIA 2027｜離線用的服務工作程式
   把「網站本身」（不含任何私人內容的程式、圖示、內建景點照片）存在這台手機，沒有網路也能打開。
   私人內容（星盤、行程、文章）不經過這裡：登入後由 App 另外存在這台手機的 IndexedDB。
   只處理同一個網址的 GET；資料庫與雲端檔案的連線一律不攔截、不快取。
   版本：每次部署都會換一個版本號。新版本先在背景下載好，等網站全部關閉、或按「更新到新版本」才換上，
   避免同一次開啟裡新舊程式混在一起。 */
const VERSION = '__VERSION__';
const CORE = __CORE__;
const PHOTOS = __PHOTOS__;
const C_CORE = 'jz-core-' + VERSION, C_PHOTO = 'jz-photos-v1';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C_CORE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('jz-core-') && k !== C_CORE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
    .then(() => caches.open(C_PHOTO))
    .then(c => Promise.all(PHOTOS.map(u => c.match(u).then(m => m || c.add(u).catch(() => null))))));
});
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return;
  if (u.pathname === '/sw.js') return;
  if (u.pathname.startsWith('/photos/') || u.pathname.startsWith('/vendor/jsQR-') || u.pathname.startsWith('/vendor/leaflet-')) { /* 照片與固定版本的工具程式：存一次就一直用 */
    e.respondWith(caches.open(C_PHOTO).then(c => c.match(u.pathname).then(m => m || fetch(r).then(res => { if (res.ok) c.put(u.pathname, res.clone()); return res; }))));
    return;
  }
  const key = r.mode === 'navigate' ? '/index.html' : u.pathname;
  if (r.mode !== 'navigate' && !CORE.includes(u.pathname)) return;
  // 網站本身：先用這台手機存的同一版（快，而且同一次開啟不會新舊混用）；手機上沒有才連網路
  e.respondWith(caches.open(C_CORE).then(c => c.match(key).then(m => m || fetch(r).then(res => { if (res.ok) c.put(key, res.clone()); return res; }))));
});
