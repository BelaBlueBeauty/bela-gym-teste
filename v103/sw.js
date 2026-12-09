const scope = new URL(self.registration.scope);
const family = 'bela-wellness-v103:' + scope.pathname + ':';
const version = family + '0d3d4be6344d8d65bd61';
const url = name => new URL(name, scope).href;
const shell = url('index.html');
const files = ['index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'].map(url);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(files.map(file => new Request(file, {credentials:'omit', cache:'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(family) && key !== version) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('Authorization') || request.headers.has('Range')) return;
  const href = request.url;
  const key = href === scope.href && request.mode === 'navigate' ? shell : href;
  if (!files.includes(key)) return;
  event.respondWith(caches.open(version).then(async cache => (await cache.match(key)) || fetch(request)));
});
