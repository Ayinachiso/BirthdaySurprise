const CACHE_NAME = "emelda-birthday-v1";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./script.js",
  "./images/giftbox.svg",
  "./images/birthdaypennant-transparent.png",
  "./images/ribbon.svg",
  "./images/me_heart.svg",
  "./images/odun_heart.svg",
  "./images/friends_heart.svg",
  "./images/family_heart.svg",
  "./images/optimized/EO1.jpg",
  "./images/optimized/EO2_.jpg",
  "./images/optimized/EO3.jpg",
  "./images/optimized/EO6_.jpg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) {
        return cached;
      }

      return fetch(event.request).then((response) => {
        const copy = response.clone();
        const url = new URL(event.request.url);

        if (url.pathname.includes("/images/optimized/") || url.pathname.endsWith(".svg") || url.pathname.endsWith(".mp3")) {
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }

        return response;
      });
    })
  );
});
