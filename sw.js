// Funciona sin conexión. Al cambiar la app, sube el número de versión.
const C = "pizarra-v1", BASE = ["./", "index.html", "estilos.css", "three.min.js", "cesped.js", "modelos.js", "app.js", "figuras.txt", "manifest.webmanifest", "icono-180.png", "icono-192.png", "icono-512.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(C).then((c) => Promise.all(BASE.map(async (a) => { const r = await fetch(a, { cache: "no-store" }); if (!r.ok) throw new Error(a); await c.put(a, r); }))).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("pizarra-") && x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return; const u = new URL(e.request.url);
  if (u.origin === location.origin) { // todo sale de la misma versión guardada; la nueva entra al volver a abrir
    e.respondWith(caches.open(C).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request).then((n) => { if (n.ok) { const k = n.clone(); caches.open(C).then((c) => c.put(e.request, k)); } return n; })));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((n) => { const k = n.clone(); caches.open(C).then((c) => c.put(e.request, k)); return n; })));
});
