/* funciona sem internet: guarda o aplicativo no computador e atualiza em segundo plano quando houver rede */
const CACHE = 'samae-eta1-pc-v1.0.3';
const ARQS = ['./', 'index.html', 'app.css', 'config.js', 'manifest.webmanifest', 'js/jszip.min.js', 'js/core.js', 'js/telas.js', 'js/telas2.js', 'js/exportar.js', 'js/telas3.js',
  'img/logo.png', 'js/kit.js', 'fonts/inter-latin-400-normal.woff2', 'fonts/inter-latin-500-normal.woff2', 'fonts/inter-latin-600-normal.woff2', 'fonts/inter-latin-700-normal.woff2', 'fonts/inter-latin-800-normal.woff2', 'img/icone-192.png', 'img/icone-512.png', 'ficha/FICHAS_DIGITAIS_OPERACIONAL_ETA1.xlsx', 'ficha/FICHAS_DIGITAIS_QUALIDADE_ETAs.xlsx'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const rede = fetch(e.request).then((r) => { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(() => null);
    return hit || (await rede) || new Response('Sem conexão', { status: 503 });
  }));
});
