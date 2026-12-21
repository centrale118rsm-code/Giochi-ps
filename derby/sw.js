// Derby del 118: serve solo per poter mettere l'icona sul telefono (21/12/2026).
// Niente copie salvate: ogni pagina e file arriva sempre fresco dalla rete.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
