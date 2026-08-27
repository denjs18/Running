// Service worker volontairement minimal : il rend l'app installable sans
// jamais servir de contenu en cache. Toutes les pages sont rendues côté
// serveur à partir de la base — un cache afficherait des habitudes cochées
// ou des séries périmées, ce qui est pire que pas d'app hors-ligne du tout.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (event) => {
  event.respondWith(fetch(event.request));
});
