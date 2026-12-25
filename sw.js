// 同網域的 App 共用快取空間：只清自己前綴的舊快取，不動其他 App
const PREFIX = 'teacher-salary-';
const CACHE = 'teacher-salary-standalone34';
const ASSETS = ['./index.html', './manifest.webmanifest', './icons/icon-v1.svg'];
self.addEventListener('install', (e) => {
  // cache:'reload' 繞過 HTTP 快取，預快取一定是線上最新版
  e.waitUntil(caches.open(CACHE)
    .then((c) => Promise.all(ASSETS.map((u) => fetch(u, {cache: 'reload'}).then((r) => c.put(u, r)).catch(() => {}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // 網路優先 + no-cache 向伺服器重新驗證，不吃 HTTP 快取的舊版；離線才用快取
  e.respondWith(
    fetch(e.request, {cache: 'no-cache'}).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}))
  );
});
