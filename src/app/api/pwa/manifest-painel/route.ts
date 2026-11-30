/**
 * Manifesto do app do painel (instalação na tela inicial)
 * ------------------------------------------------------------
 * Só é servido quando ?caminho= é exatamente um dos endereços secretos
 * de login (lidos da env no servidor). Qualquer outro valor vira 404,
 * para ninguém usar esta rota para adivinhar o endereço.
 * O endereço em si não fica em arquivo, env pública, sitemap, robots
 * nem no pacote JS: vem só do parâmetro, conferido aqui na hora.
 * start_url é o login secreto; o escopo é "/" para, depois do login,
 * o painel (/admin) e a verificação em duas etapas continuarem no app.
 */

import { NextResponse } from "next/server";
import { rotaSecreta } from "@/constants/rotasAcesso";
import { timingSafeEqual } from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ICONES = [
  { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
  { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
  { src: "/icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
];

function naoEncontrado() {
  return new NextResponse(null, {
    status: 404,
    headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}

/** Normaliza o caminho pedido: uma barra, sem query, no formato do login secreto. */
function normalizarCaminho(valor: string | null): string | null {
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

export async function GET(req: Request) {
  const caminho = normalizarCaminho(new URL(req.url).searchParams.get("caminho"));
  if (!caminho) return naoEncontrado();

  const admin = rotaSecreta(process.env.ROTA_SECRETA_ADMIN);
  const deus = rotaSecreta(process.env.ROTA_SECRETA_DEUS);
  if (!mesmoCaminho(caminho, admin) && !mesmoCaminho(caminho, deus)) return naoEncontrado();

  const manifesto = {
    id: caminho,
    name: "ACMRB Painel",
    short_name: "Painel",
    description: "Painel administrativo da ACMRB Reciclaê.",
    lang: "pt-BR",
    start_url: caminho,
    scope: "/",
    display: "standalone" as const,
    background_color: "#ffffff",
    theme_color: "#166534",
    icons: ICONES,
  };

  return new NextResponse(JSON.stringify(manifesto), {
    status: 200,
    headers: {
      "Content-Type": "application/manifest+json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
