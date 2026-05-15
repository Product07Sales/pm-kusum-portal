// PM-Kusum Officer PWA — offline shell only.
// Strategy: cache the navigation chrome + icons; network-first for everything else.

const CACHE = "pm-kusum-officer-v1";
const SHELL = [
  "/m",
  "/manifest.json",
  "/icon-192.svg",
  "/icon-512.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Never cache API, events, mock checkout
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/mock-checkout")) return;

  // Navigation requests for /m/* — network-first, fallback to cached shell
  if (req.mode === "navigate" && url.pathname.startsWith("/m")) {
    event.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match(req).then((r) => r || caches.match("/m")))
    );
    return;
  }

  // Static assets — cache-first
  if (url.pathname.match(/\.(svg|png|ico|json|woff2?)$/)) {
    event.respondWith(
      caches.match(req).then((cached) => cached || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      }))
    );
  }
});
