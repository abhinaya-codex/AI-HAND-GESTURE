const CACHE = "abhinaya-ai-v2"; // bump this on every future deploy that changes index.html
const SHELL = ["./", "./index.html", "./manifest.json"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network-first for the app shell (index.html, manifest) — always try to fetch the
// latest version first so a fresh deploy is picked up on the very next load, only
// falling back to the cached copy if the network is unavailable (offline support).
// Network-first (with cache fallback) for everything else too — this lets the
// MediaPipe/Three.js CDN assets update normally while keeping the app usable offline
// once they've been fetched once.
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        const resClone = res.clone();
        caches.open(CACHE).then((cache) => cache.put(req, resClone));
        return res;
      })
      .catch(() => caches.match(req))
  );
});
