// Service worker do DOM Agenda: permite instalar como app e abrir mais rápido.
// Arquivos do próprio site: busca na internet primeiro (sempre a versão nova) e usa a cópia salva se estiver sem sinal.
// Dados do Supabase e outros sites não passam por aqui.
const CACHE = "dom-agenda-v1";
const CORE = ["./", "index.html", "style.css", "app.js", "config.js", "logo-dom-agenda.png", "logo-ministerio.png", "icons/icon-192.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("index.html")))
  );
});
