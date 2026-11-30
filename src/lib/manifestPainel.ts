/**
 * Metadados do manifesto do painel (área de login secreta)
 * ------------------------------------------------------------
 * O layout lê o caminho original enviado pelo middleware (cabeçalho
 * interno) e aponta o <link rel="manifest"> para a rota que monta o
 * manifesto na hora. O endereço secreto não é gravado em arquivo.
 */

import type { Metadata } from "next";
import { headers } from "next/headers";
import { CABECALHO_CAMINHO_INSTALACAO } from "@/constants/rotasAcesso";
import { semIndexar } from "@/lib/seo";

export async function metaManifestPainel(title: string): Promise<Metadata> {
  const caminho = (await headers()).get(CABECALHO_CAMINHO_INSTALACAO)?.trim() ?? "";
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
      statusBarStyle: "default",
    },
  };
}
