// Offline support for Sketchpad.
// The app opens from the saved copy at once, then checks for a newer one in the background.
// A new version waits until you tap "Update ready", so nothing is lost mid-drawing.
const CACHE = 'sketchpad-v11';
const CORE = ['./', 'index.html', 'manifest.webmanifest'];                      // must be there for the app to work offline
const EXTRA = ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'favicon.svg', 'favicon.ico', 'favicon-32.png', 'logo.svg', 'og-image.png', 'screenshot-wide.png', 'screenshot-narrow.png'];
const KNOWN = new Set(CORE.concat(EXTRA).map(f => { const u = new URL(f, self.location); return u.origin + u.pathname; }));
const SCOPE = new URL('./', self.location).pathname;

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(CORE.map(f => new Request(f, { cache: 'reload' })));                                                          // if one of these is missing, install fails loudly
  await Promise.allSettled(EXTRA.map(f => c.add(new Request(f, { cache: 'reload' }))));                            // a missing icon must never break the app
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('sketchpad-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== self.location.origin) return;
  const nav = req.mode === 'navigate';
  if (nav ? !(url.pathname === SCOPE || url.pathname === SCOPE + 'index.html') : !KNOWN.has(url.origin + url.pathname)) return;   // leave the rest of the site alone
  const key = nav ? new URL('./', self.location).href : url.origin + url.pathname;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), saved = await c.match(key);
    const fresh = fetch(nav ? key : req, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
    if (saved) { e.waitUntil(fresh.catch(() => {})); return saved; }
    return fresh;
  })());
});
