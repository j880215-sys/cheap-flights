// 便宜機票小工具 service worker：快取核心檔案，支援離線開啟
const CACHE = 'cheap-flights-v1';
const FILES = [
  './',
  './index.html',
  './%E4%BE%BF%E5%AE%9C%E6%A9%9F%E7%A5%A8%E5%B0%8F%E5%B7%A5%E5%85%B7.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// 網路優先、失敗時用快取（確保拿到最新版，離線也能開）
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(()=>{});
      return res;
    }).catch(() => caches.match(e.request, {ignoreSearch:true}))
  );
});
