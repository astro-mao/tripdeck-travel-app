/* 行册 TripDeck · 离线缓存（App Shell） */
const CACHE = 'tripdeck-pwa-v11';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './tripdeck-data.json'
];

self.addEventListener('install', e=>{
  e.waitUntil(
    caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())
  );
});

self.addEventListener('activate', e=>{
  e.waitUntil(
    caches.keys().then(keys=>Promise.all(
      keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))
    )).then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch', e=>{
  const req = e.request;
  if(req.method !== 'GET') return;
  const url = new URL(req.url);
  if(url.origin !== self.location.origin) return; // 不外链缓存
  // App Shell：网络优先（在线永远拿最新版，改动即时生效），断网回落缓存（机场可用）
  e.respondWith(
    fetch(req).then(res=>{
      if(res && res.ok){
        const cp = res.clone();
        caches.open(CACHE).then(c=>c.put(req, cp));
      }
      return res;
    }).catch(()=>caches.match(req).then(hit=> hit || caches.match('./index.html')))
  );
});
