/**
 * sw.js — service worker: o que faz o sistema virar "app" no celular.
 *
 * 1. Guarda uma cópia das páginas para abrir mesmo com internet ruim.
 *    Estratégia "rede primeiro": tenta a versão nova; sem internet, usa a cópia.
 * 2. Recebe o toque no aviso de aniversário e abre o WhatsApp.
 * 3. (Versão real) Recebe o Web Push que o servidor manda no horário marcado.
 */
const CACHE = 'arlindo-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((chaves) => Promise.all(chaves.filter((c) => c !== CACHE).map((c) => caches.delete(c))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then((resp) => {
        const copia = resp.clone();
        caches.open(CACHE).then((c) => c.put(req, copia));
        return resp;
      })
      .catch(() => caches.match(req)),
  );
});

// Toque no aviso: "Mandar parabéns" (ou no próprio aviso) abre o WhatsApp
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  if (e.action === 'depois') return;
  const url = e.notification.data?.url;
  if (url) e.waitUntil(self.clients.openWindow(url));
});

// VERSÃO REAL (com back-end): o servidor manda { titulo, texto, url, tag }
self.addEventListener('push', (e) => {
  const d = e.data ? e.data.json() : null;
  if (!d) return;
  e.waitUntil(self.registration.showNotification(d.titulo, {
    body: d.texto,
    icon: 'assets/img/icons/icon-192.png',
    tag: d.tag,
    data: { url: d.url },
    actions: [{ action: 'enviar', title: 'Mandar parabéns' }, { action: 'depois', title: 'Depois' }],
  }));
});
