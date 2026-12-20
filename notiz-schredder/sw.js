// Service worker: lets the game install and start offline.
// Network first, so a new version on GitHub Pages arrives at once. The cache is the offline fallback.
const CACHE = "notiz-schredder-v16";
const FILES = [
  "./", "index.html", "css/style.css", "js/data.js", "js/net.js", "js/game.js", "js/pwa.js",
  "vendor/mqtt.min.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    // All games share one origin: delete only old caches of this game.
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("notiz-schredder-v") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: "no-cache" })
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === "navigate" ? caches.match("index.html") : Response.error())))
  );
});
