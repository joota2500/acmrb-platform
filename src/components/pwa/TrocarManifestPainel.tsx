"use client";

/**
 * Garante o link do manifesto do painel no login, usando o arquivo
 * da raiz do site (sem query). Reforço caso o HTML ainda aponte para
 * o manifesto público.
 */

import { useEffect } from "react";
import { HREF_MANIFESTO_PAINEL } from "@/lib/manifestPainel";

export default function TrocarManifestPainel() {
  useEffect(() => {
    const caminho = window.location.pathname.replace(/\/+$/, "") || "/";
    if (!/^\/[a-z0-9-]{6,60}$/i.test(caminho)) return;
    let link = document.querySelector('link[rel="manifest"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.rel = "manifest";
      document.head.appendChild(link);
    }
    if (link.getAttribute("href") !== HREF_MANIFESTO_PAINEL) {
      link.setAttribute("href", HREF_MANIFESTO_PAINEL);
    }
  }, []);
  return null;
}
