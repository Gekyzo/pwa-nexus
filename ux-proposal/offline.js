// Cache only the proposal shell, even when served alongside another application.
const cacheName = "nexus-atlas-shell-v1-" + self.registration.scope;
const assets = [
  "index.html",
  "atlas.css",
  "assets/geist.woff2",
  "js/art.js",
  "js/simulation.js",
  "js/workspace.js",
  "js/nexus.js",
  "docs/functional-parity.md",
];
const urls = new Set(
  assets.map((path) => new URL(path, self.registration.scope).href),
);
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) => cache.addAll(assets))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const address = new URL(request.url);
  address.hash = "";
  const href = address.href;
  const target =
    href === self.registration.scope ? new URL("index.html", href).href : href;
  if (!urls.has(target)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName);
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(target, response.clone());
        return response;
      } catch (error) {
        const cached = await cache.match(target);
        if (cached) return cached;
        throw error;
      }
    })(),
  );
});
