/**
 * Manifesto do site público (instalar a home na tela inicial)
 * ------------------------------------------------------------
 * A rota é só o arquivo. O <link rel="manifest"> entra pelo
 * metadata do layout raiz, para as páginas do painel poderem
 * trocar pelo manifesto do painel sem o Next injetar os dois.
 */

import { NextResponse } from "next/server";

export const dynamic = "force-static";

const manifesto = {
  name: "ACMRB",
  short_name: "Reciclaê",
  description: "Coleta seletiva, reciclagem e transparência em Baturité – CE.",
  lang: "pt-BR",
  start_url: "/",
  scope: "/",
  display: "standalone",
  background_color: "#ffffff",
  theme_color: "#2e5e4e", // --color-brand
  icons: [
    { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "/icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
};

export function GET() {
  return new NextResponse(JSON.stringify(manifesto), {
    status: 200,
    headers: {
      "Content-Type": "application/manifest+json",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
