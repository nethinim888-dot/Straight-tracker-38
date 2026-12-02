
var C = "study-tracker-v4";

var F = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-512.png"
];

self.addEventListener("install", function(e) {
  e.waitUntil(
    caches.open(C).then(function(cache) {
      return Promise.all(
        F.map(function(url) {
          return cache.add(url).catch(function() {});
        })
      );
    })
  );

  self.skipWaiting();
});

self.addEventListener("activate", function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.filter(function(key) {
          return key !== C;
        }).map(function(key) {
          return caches.delete(key);
        })
      );
    }).then(function() {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function(e) {
  var r = e.request;

  if (r.method !== "GET") return;

  e.respondWith(
    caches.match(r, {ignoreSearch: true}).then(function(hit) {

      if (hit) return hit;

      return fetch(r).then(function(res) {

        if (res && (res.ok || res.type === "opaque")) {

          return caches.open(C).then(function(cache) {
            return cache.put(r, res.clone()).then(function() {
              return res;
            }).catch(function() {
              return res;
            });
          });

        }

        return res;

      }).catch(function() {

        if (r.mode === "navigate") {
          return caches.match("./").then(function(page) {
            return page || caches.match("index.html");
          });
        }

        return Response.error();

      });

    })
  );
});
