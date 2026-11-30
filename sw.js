// Offline support. Each deploy bumps CACHE: the browser sees a changed sw.js, the new
// worker downloads a complete fresh copy of the app, then swaps it in all at once,
// so old and new files never mix. Until then the app runs entirely from cache.
const CACHE = 'hppl-v2';
const CORE = [
  './', 'index.html', 'css/app.css', 'manifest.webmanifest', 'img/icon.svg', 'img/icon-192.png', 'img/icon-512.png',
  'src/app.js', 'src/program.js', 'src/history.js', 'src/progression.js', 'src/week.js', 'src/xp.js', 'src/backup.js', 'src/db.js', 'src/media.js',
  'src/ui/shared.js', 'src/ui/swap.js', 'src/ui/day.js', 'src/ui/home.js', 'src/ui/history.js', 'src/ui/settings.js',
];
const BGS = ['legs', 'push', 'kbA', 'pull', 'arms', 'kbB', 'run', 'rest'].map(k => `img/bg/${k}.jpg`);

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })));
    await Promise.all(BGS.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    try { return await fetch(e.request); }
    catch { return (await c.match('index.html')) || Response.error(); }
  })());
});
