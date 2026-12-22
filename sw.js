/* سباك ميامي — service worker (offline + speed) v3 */
var VERSION = 'sabak-pwa-v3';
var SHELL = VERSION + '-shell';
var RUNTIME = VERSION + '-rt';
var PRECACHE = [
  '/', '/offline/', '/app/', '/manifest.webmanifest',
  '/assets/css/site.css', '/assets/js/app.js', '/assets/js/boost.js',
  '/assets/pwa/install.css', '/assets/pwa/install.js',
  '/assets/fonts/cairo-39475a8b.woff2', '/assets/fonts/cairo-93eb7989.woff2', '/assets/fonts/cairo-e0637723.woff2',
  '/assets/icons/icon-192.png', '/assets/icons/icon-512.png',
  '/apple-touch-icon.png', '/favicon-32.png',
  '/services/', '/areas/', '/contact/', '/links/'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(SHELL).then(function (cache) {
      return Promise.all(PRECACHE.map(function (url) {
        return cache.add(new Request(url, { cache: 'reload' })).catch(function () { /* a miss must not block install */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== SHELL && k !== RUNTIME) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function isAsset(url) { return url.pathname.indexOf('/assets/') === 0; }

function putInCache(name, request, response) {
  if (!response || response.status !== 200 || response.type === 'opaque') return response;
  var copy = response.clone();
  caches.open(name).then(function (c) { c.put(request, copy); });
  return response;
}

function withTimeout(promise, ms) {
  return new Promise(function (resolve, reject) {
    var t = setTimeout(function () { reject(new Error('timeout')); }, ms);
    promise.then(function (v) { clearTimeout(t); resolve(v); },
                 function (e) { clearTimeout(t); reject(e); });
  });
}

/* pages: fresh first, cached copy if the network is slow or gone */
function networkFirst(request) {
  return new Promise(function (resolve) {
    var settled = false;
    var timer = setTimeout(function () {
      if (settled) return;
      caches.match(request).then(function (hit) {
        if (hit && !settled) { settled = true; resolve(hit); }
      });
    }, 3500);
    fetch(request).then(function (response) {
      clearTimeout(timer);
      putInCache(RUNTIME, request, response.clone());
      if (!settled) { settled = true; resolve(response); }
    }).catch(function () {
      clearTimeout(timer);
      caches.match(request).then(function (hit) {
        if (settled) return;
        settled = true;
        if (hit) { resolve(hit); return; }
        caches.match('/offline/').then(function (off) {
          resolve(off || new Response('مفيش نت دلوقتي — كلّمنا على 01283482864', {
            status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' }
          }));
        });
      });
    });
  });
}

/* assets: cached copy first, refreshed in the background, never left hanging */
function cacheFirst(request) {
  return caches.match(request).then(function (hit) {
    var network = withTimeout(fetch(request), 8000).then(function (response) {
      putInCache(RUNTIME, request, response.clone());
      return response;
    }).catch(function () {
      return hit || new Response('', { status: 504, statusText: 'asset unavailable' });
    });
    return hit || network;
  });
}

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;
  var url;
  try { url = new URL(request.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') { event.respondWith(networkFirst(request)); return; }
  if (isAsset(url)) { event.respondWith(cacheFirst(request)); return; }
  if (url.pathname === '/manifest.webmanifest' || url.pathname === '/sw.js') return;
  event.respondWith(cacheFirst(request));
});

self.addEventListener('message', function (event) {
  if (event.data === 'skip-waiting') self.skipWaiting();
});
