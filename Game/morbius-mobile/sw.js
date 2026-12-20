/* Morbius Mobile: keeps the app working with no signal. Bump VER when files change. */
const VER = "mbm-5";
const FILES = ["./", "./index.html", "./mb-data.enc", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-180.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VER).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if(e.request.method !== "GET") return;
  e.respondWith((e.request.url.startsWith(self.location.origin) ? fetch(e.request.url, {cache:"no-cache"}) : fetch(e.request)).then(r => { const c = r.clone(); caches.open(VER).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, {ignoreSearch:true}).then(r => r || (e.request.mode === "navigate" ? caches.match("./index.html") : Response.error()))));
});
