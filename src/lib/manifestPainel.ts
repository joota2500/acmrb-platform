/**
 * Metadados do manifesto do painel (login secreto e /admin)
 * ------------------------------------------------------------
 * O HTML inicial aponta para /manifest-painel.webmanifest (sem query),
 * com as metas apple-mobile-web-app-capable e mobile-web-app-capable.
 * O endereço secreto não é gravado em arquivo nem no pacote JS.
 */

import type { Metadata } from "next";
import { semIndexar } from "@/lib/seo";

/** Caminho fixo na raiz do site: o iOS lê este link no HTML do login. */
export const HREF_MANIFESTO_PAINEL = "/manifest-painel.webmanifest";

export async function metaManifestPainel(title: string): Promise<Metadata> {
  return {
    ...semIndexar,
    title,
    applicationName: "ACMRB Painel",
    manifest: HREF_MANIFESTO_PAINEL,
    appleWebApp: {
      capable: true,
      title: "ACMRB Painel",
      statusBarStyle: "black-translucent",
    },
    icons: {
      apple: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    },
    other: {
      "apple-mobile-web-app-capable": "yes",
      "mobile-web-app-capable": "yes",
    },
  };
}
