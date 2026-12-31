const CACHE_NAME = "ekokum-sksb-pwa-v9";
const CORE_ASSETS = [
  "/",
  "/index.html",
  "/manifest.json",
  "/api-bridge.js",
  "https://iili.io/oIqDuAF.png",
  "https://iili.io/ouZQR5b.png"
];

self.addEventListener("install", function (event) {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(CORE_ASSETS).catch(function () {});
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (key) {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
      );
  self.clients.claim();
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET" || event.request.url.indexOf("script.google.com") !== -1) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then(function (networkResponse) {
        return networkResponse;
      })
      .catch(function () {
        return caches.match(event.request);
      })
  );
});
