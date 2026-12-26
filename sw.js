// เปลี่ยนเลขเวอร์ชันทุกครั้งที่แก้ไฟล์ เพื่อให้ iPad โหลดของใหม่
const CACHE = 'booth-pos-v12';
const FILES = ['./', './index.html', './qrcode.min.js', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './menu-popcorn.jpg', './menu-nugget.jpg', './menu-fries.jpg', './menu-cheese.jpg', './menu-noodle.jpg', './menu-mix.jpg', './menu-mixs.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, {ignoreSearch: true}).then(hit => hit ||
      fetch(e.request).then(res => {
        if (res.ok && new URL(e.request.url).origin === location.origin) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      }).catch(() => caches.match('./index.html')))
  );
});
