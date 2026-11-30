"use client";

/**
 * Troca o link do manifesto no login do painel, usando o endereço que
 * está na barra do navegador (não um valor gravado no código).
 * Reforço caso o HTML inicial ainda aponte para o manifesto público.
 */

import { useEffect } from "react";

export default function TrocarManifestPainel() {
  useEffect(() => {
    const caminho = window.location.pathname.replace(/\/+$/, "") || "/";
    if (!/^\/[a-z0-9-]{6,60}$/i.test(caminho)) return;
    const href = `/api/pwa/manifest-painel?caminho=${encodeURIComponent(caminho)}`;
    let link = document.querySelector('link[rel="manifest"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.rel = "manifest";
      document.head.appendChild(link);
    }
    if (link.getAttribute("href") !== href) link.setAttribute("href", href);
  }, []);
  return null;
}
