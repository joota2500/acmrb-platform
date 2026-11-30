"use client";

/**
 * RegistrarSW — registra o service worker só em produção.
 * Não roda em desenvolvimento para não atrapalhar o recarregamento.
 */

import { useEffect } from "react";

export default function RegistrarSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    const registrar = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        /* registro falhou (navegador antigo ou arquivo ausente); o site segue normal */
      });
    };
    if (document.readyState === "complete") registrar();
    else window.addEventListener("load", registrar, { once: true });
  }, []);

  return null;
}
