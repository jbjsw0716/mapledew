const cacheName = 'mapledew-minihome-v11';
const appEntry = '/minihome/app';
const appScope = '/minihome/';
const isDevelopment = new URL(self.location.href).searchParams.has('dev');
const isMiniHomeWorker = new URL(self.registration.scope).pathname === appScope;

// 빌드된 앱 화면과 필수 번들을 설치 시점에 저장한다.
async function prepareShell() {
  const response = await fetch(appEntry, { cache: 'no-store' });
  if (!response.ok) throw new Error('Could not cache MapleDew');
  const html = await response.clone().text();
  const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((match) => match[1]);
  const cache = await caches.open(cacheName);
  await cache.addAll([...new Set(assets)]);
  await cache.put(appEntry, response);
}

self.addEventListener('install', (event) => {
  event.waitUntil((isDevelopment || !isMiniHomeWorker ? Promise.resolve() : prepareShell()).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  if (!isMiniHomeWorker) return;
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith('mapledew-minihome-') && name !== cacheName).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

// 미니홈피 주소의 탐색에만 오프라인 앱 화면을 제공한다.
self.addEventListener('fetch', (event) => {
  if (!isMiniHomeWorker || isDevelopment || event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (event.request.mode === 'navigate' && url.pathname.startsWith(appScope)) {
    event.respondWith(fetch(event.request).catch(async () => (await caches.match(appEntry, { cacheName })) ?? Response.error()));
    return;
  }

  if (!['/assets/', '/brand/', '/media/'].some((prefix) => url.pathname.startsWith(prefix)) || event.request.headers.has('range')) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(event.request);
    if (cached) return cached;
    const response = await fetch(event.request);
    if (response.ok && response.status === 200) await cache.put(event.request, response.clone());
    return response;
  })());
});

