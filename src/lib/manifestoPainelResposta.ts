/**
 * Resposta HTTP do manifesto do painel
 * ------------------------------------------------------------
 * Usado por /manifest-painel.webmanifest e pela rota antiga em /api/pwa.
 * O start_url só é montado se o caminho for um login secreto válido
 * (query, cookie "admin"|"deus" ou o referer da mesma origem).
 * Sem isso a resposta é 404. O endereço secreto não é gravado em arquivo.
 */

import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { COOKIE_PAINEL_ENTRADA, rotaSecreta } from "@/constants/rotasAcesso";

const ICONES = [
  { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
  { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
  { src: "/icons/icon-192-maskable.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
  { src: "/icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
];

function naoEncontrado() {
  return new NextResponse(null, {
    status: 404,
    headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}

/** Normaliza o caminho pedido: uma barra, sem query, no formato do login secreto. */
export function normalizarCaminho(valor: string | null): string | null {
  if (!valor) return null;
  let bruto = valor.trim();
  try {
    bruto = decodeURIComponent(bruto);
  } catch {
    return null;
  }
  const soCaminho = bruto.split("?")[0].split("#")[0].replace(/\\/g, "");
  const comBarra = soCaminho.startsWith("/") ? soCaminho : `/${soCaminho}`;
  const limpo = comBarra.replace(/\/+$/, "") || "/";
  if (limpo.includes("..") || limpo.includes("//") || limpo.includes("%")) return null;
  if (!/^\/[a-z0-9-]{6,60}$/i.test(limpo)) return null;
  return limpo;
}

function mesmoCaminho(a: string, b: string | null): boolean {
  if (!b) return false;
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  try {
    return timingSafeEqual(ba, bb);
  } catch {
    return false;
  }
}

function caminhoPermitido(caminho: string): boolean {
  const admin = rotaSecreta(process.env.ROTA_SECRETA_ADMIN);
  const deus = rotaSecreta(process.env.ROTA_SECRETA_DEUS);
  return mesmoCaminho(caminho, admin) || mesmoCaminho(caminho, deus);
}

function valorCookie(header: string, nome: string): string | null {
  for (const parte of header.split(";")) {
    const i = parte.indexOf("=");
    if (i < 0) continue;
    const chave = parte.slice(0, i).trim();
    if (chave === nome) {
      try {
        return decodeURIComponent(parte.slice(i + 1).trim());
      } catch {
        return parte.slice(i + 1).trim();
      }
    }
  }
  return null;
}

/** Origem que o aparelho está usando (host encaminhado), não só req.url. */
export function origemDaRequisicao(req: Request): string {
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "")
    .split(",")[0]
    ?.trim();
  const proto = (req.headers.get("x-forwarded-proto") ?? "https").split(",")[0]?.trim() || "https";
  if (host) return `${proto}://${host}`;
  try {
    return new URL(req.url).origin;
  } catch {
    return "";
  }
}

function origemDoReferer(referer: string): string | null {
  try {
    return new URL(referer).origin;
  } catch {
    return null;
  }
}

function resolverCaminho(req: Request): string | null {
  const url = new URL(req.url);
  const daQuery = normalizarCaminho(url.searchParams.get("caminho"));
  if (daQuery && caminhoPermitido(daQuery)) return daQuery;

  const marcador = valorCookie(req.headers.get("cookie") ?? "", COOKIE_PAINEL_ENTRADA);
  if (marcador === "deus") {
    const caminho = rotaSecreta(process.env.ROTA_SECRETA_DEUS);
    if (caminho) return caminho;
  }
  if (marcador === "admin") {
    const caminho = rotaSecreta(process.env.ROTA_SECRETA_ADMIN);
    if (caminho) return caminho;
  }

  const referer = req.headers.get("referer") ?? req.headers.get("referrer");
  if (referer) {
    const origemRef = origemDoReferer(referer);
    const origemReq = origemDaRequisicao(req);
    let origemUrl = "";
    try {
      origemUrl = new URL(req.url).origin;
    } catch {
      origemUrl = "";
    }
    if (origemRef && (origemRef === origemReq || origemRef === origemUrl)) {
      let caminhoRef: string | null = null;
      try {
        caminhoRef = normalizarCaminho(new URL(referer).pathname);
      } catch {
        caminhoRef = null;
      }
      if (caminhoRef && caminhoPermitido(caminhoRef)) return caminhoRef;
    }
  }

  return null;
}

export function servirManifestoPainel(req: Request): NextResponse {
  const caminho = resolverCaminho(req);
  if (!caminho) return naoEncontrado();

  const origem = origemDaRequisicao(req);
  // Caminhos relativos: o arquivo vive na raiz do site, então "/" e o
  // start_url resolvem na origem (não em /api/pwa/). O iOS também aplica
  // melhor o escopo quando ele coincide com a origem da página.
  const manifesto = {
    id: origem ? `${origem}/acmrb-painel` : "/acmrb-painel",
    name: "ACMRB Painel",
    short_name: "Painel",
    description: "Painel administrativo da ACMRB Reciclaê.",
    lang: "pt-BR",
    start_url: caminho,
    scope: "/",
    display: "standalone" as const,
    display_override: ["standalone"],
    background_color: "#166534",
    theme_color: "#166534",
    icons: ICONES,
  };

  return new NextResponse(JSON.stringify(manifesto), {
    status: 200,
    headers: {
      "Content-Type": "application/manifest+json",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
