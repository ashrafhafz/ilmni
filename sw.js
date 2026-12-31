/* علمني شكرا — service worker: يخلي التطبيق يفتح من غير نت، وبيوصل التحديثات فورًا */
var VERSION = 'ilmni-v2';
var CORE = [
  './', './index.html', './styles.css', './app-shell.css',
  './data.js', './app-data.js', './app.js', './app-shell.js',
  './counters.css', './counters.js', './manifest.json',
  './icon-192.png', './icon-512.png', './identity-square.jpg'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (c) {
      return Promise.all(CORE.map(function (u) {
        return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function isVideo(url) {
  return /\.(mp4|webm|m4a|mp3)$/i.test(url.pathname);
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (isVideo(url)) return; /* الفيديو من الشبكة مباشرة، مش بيتخزن */

  /* صفحات: الشبكة الأول، ولو مفيش نت نفتح النسخة المخزنة */
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put('./index.html', copy); });
        return res;
      }).catch(function () {
        return caches.match('./index.html', { ignoreSearch: true }).then(function (r) { return r || caches.match('./'); });
      })
    );
    return;
  }

  /* ملفات الكود: الشبكة الأول عشان التحديث يوصل، والكاش لو النت قطع */
  if (/\.(?:js|css|webmanifest|json)$/i.test(url.pathname) || url.pathname.endsWith('/')) {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: true });
      })
    );
    return;
  }

  /* صور: الكاش الأول */
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); });
        return res;
      });
    })
  );
});
