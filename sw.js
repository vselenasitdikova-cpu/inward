/* Офлайн-режим: приложение открывается и без интернета.
   Свои файлы: сначала сеть (чтобы обновления приходили сразу), при её отсутствии — кэш.
   Запросы к Google-таблице и погоде не кэшируются. */
const CACHE = "inward-v2";
const SHELL = ["./", "index.html", "css/app.css?v=2", "js/plan.js?v=1", "js/app.js?v=2", "manifest.webmanifest", "icons/icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  const own = u.origin === location.origin, fonts = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!own && !fonts) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: own && u.pathname.endsWith("/") }).then(r => r || caches.match("index.html"))));
});
