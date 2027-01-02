// Zuerst aus dem Speicher, damit der Start sofort weitergeht; im Hintergrund wird aktualisiert.
const CACHE = "formfutter-v1";
const FILES = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith("formfutter-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  const neu = fetch(e.request).then(r => {
    if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request.url.split("?")[0], k))); }
    return r;
  });
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => { if (r) { neu.catch(() => {}); return r; } return neu; }));
});
