/**
 * Metadados do manifesto do painel (login secreto e /admin)
 * ------------------------------------------------------------
 * O caminho original vem do cabeçalho do middleware ou, no /admin, do
 * cookie "admin" | "deus" + a env no servidor. O endereço secreto não
 * é gravado em arquivo nem no pacote JS.
 */

import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { CABECALHO_CAMINHO_INSTALACAO, COOKIE_PAINEL_ENTRADA, rotaSecreta } from "@/constants/rotasAcesso";
import { semIndexar } from "@/lib/seo";

async function caminhoDoManifesto(): Promise<string> {
  const doCabecalho = (await headers()).get(CABECALHO_CAMINHO_INSTALACAO)?.trim() ?? "";
  if (doCabecalho) return doCabecalho;
  const marcador = (await cookies()).get(COOKIE_PAINEL_ENTRADA)?.value;
  if (marcador === "deus") return rotaSecreta(process.env.ROTA_SECRETA_DEUS) ?? "";
  if (marcador === "admin") return rotaSecreta(process.env.ROTA_SECRETA_ADMIN) ?? "";
  return rotaSecreta(process.env.ROTA_SECRETA_ADMIN) ?? rotaSecreta(process.env.ROTA_SECRETA_DEUS) ?? "";
}

export async function metaManifestPainel(title: string): Promise<Metadata> {
  const caminho = await caminhoDoManifesto();
  const manifesto = caminho
    ? `/api/pwa/manifest-painel?caminho=${encodeURIComponent(caminho)}`
    : undefined;

  return {
    ...semIndexar,
    title,
    applicationName: "ACMRB Painel",
    manifest: manifesto,
    appleWebApp: {
      capable: true,
      title: "ACMRB Painel",
      statusBarStyle: "black-translucent",
    },
    icons: {
      apple: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    },
    other: {
      "mobile-web-app-capable": "yes",
    },
  };
}
