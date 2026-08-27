"use client";

import { useEffect } from "react";

/** Enregistre le service worker : c'est ce qui rend l'app installable. */
export function ServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Échec silencieux : l'app reste parfaitement utilisable dans l'onglet.
    });
  }, []);
  return null;
}
