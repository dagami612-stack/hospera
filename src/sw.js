/* Hospera 서비스 워커 — 앱 셸 오프라인 캐시 (http/https 제공 시에만 동작) */
const CACHE = 'hospera-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // Anthropic API 등 외부 호출은 캐시하지 않고 네트워크로 통과
  if (new URL(req.url).origin !== self.location.origin) return;
  // 앱 셸: 캐시 우선 → 네트워크 폴백 (오프라인에서도 실행)
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
