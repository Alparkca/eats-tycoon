/* 배달의 잇츠 오프라인 캐시 (v9.8)
   - 페이지·game.js: 인터넷 먼저(새 버전 바로 반영), 안 되면 저장본
   - 그림·모델·소리 등: 저장본 먼저 바로 쓰고, 뒤에서 새로 받아 갱신(다음 실행에 반영) */
const CACHE = 'eats-cache-15';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === self.location.origin, cdn = url.hostname === 'cdn.jsdelivr.net';
  if (!same && !cdn) return;
  if (same && url.pathname.endsWith('sw.js')) return;
  const fresh = req.mode === 'navigate' || /\/(index\.html)?$/.test(url.pathname) || url.pathname.endsWith('game.js') || url.pathname.endsWith('manifest.json');
  if (fresh) {
    e.respondWith((async () => { const c = await caches.open(CACHE);
      try { const r = await fetch(req.mode === 'navigate' ? req.url : req, { cache: 'no-cache', credentials: 'same-origin' }); if (r.ok) c.put(req, r.clone()); return r; } // v9.10: 브라우저 HTTP 캐시(깃허브 10분)도 건너뛰고 항상 새로 확인
      catch (err) { return (await c.match(req, { ignoreSearch: true })) || Response.error(); } })());
    return;
  }
  e.respondWith((async () => { const c = await caches.open(CACHE); const hit = await c.match(req);
    const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || Response.error(); })());
});
