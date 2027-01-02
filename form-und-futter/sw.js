// Start vom Startbildschirm (?start) zuerst aus dem Speicher, damit es sofort weitergeht.
// Alles andere zuerst aus dem Netz, damit Änderungen gleich ankommen.
const CACHE = "formfutter-v3";
const FILES = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: "reload"})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith("formfutter-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  const neu = fetch(e.request.url, {cache: "no-cache"}).then(r => {
    if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request.url.split("?")[0], k))); }
    return r;
  });
  const alt = caches.match(e.request, {ignoreSearch: true});
  if (new URL(e.request.url).searchParams.has("start")) e.respondWith(alt.then(r => { if (r) { neu.catch(() => {}); return r; } return neu; }));
  else e.respondWith(neu.catch(() => alt.then(r => r || Response.error())));
});
