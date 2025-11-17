const CACHE_NAME = "task-manager-cache-v1";
const urlsToCache = [
  "index.html",
  "manifest.json",
  "https://cdn.tailwindcss.com/",
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap",
];

self.addEventListener("install", (event) => {
  console.log(
    "[Service Worker] Install event triggered. Attempting to cache assets."
  );
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        console.log(
          "[Service Worker] Cache opened. Attempting to add URLs one by one."
        );
        return Promise.all(
          urlsToCache.map((url) => {
            return fetch(url)
              .then((response) => {
                if (!response.ok) {
                  throw new Error(
                    `Failed to fetch ${url}: ${response.statusText}`
                  );
                }
                return cache.put(url, response);
              })
              .catch((error) => {
                console.error(
                  `[Service Worker] Failed to cache ${url}:`,
                  error
                );
                // Don't re-throw the error, so the Promise.all doesn't fail.
              });
          })
        );
      })
      .then(() => {
        console.log(
          "[Service Worker] All available assets cached successfully!"
        );
      })
      .catch((error) => {
        console.error("[Service Worker] Caching process failed:", error);
      })
  );
});

self.addEventListener("activate", (event) => {
  console.log("[Service Worker] Activate event triggered.");
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log("[Service Worker] Deleting old cache:", cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches
      .match(event.request)
      .then((response) => {
        if (response) {
          console.log(
            `[Service Worker] Serving from cache: ${event.request.url}`
          );
          return response;
        }
        console.log(
          `[Service Worker] Fetching from network: ${event.request.url}`
        );
        return fetch(event.request);
      })
      .catch((error) => {
        console.error("Fetch failed:", error);
      })
  );
});
