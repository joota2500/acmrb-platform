/**
 * Encerra o cookie de sessão do painel (sem redirecionar)
 * ------------------------------------------------------------
 * Usado no app instalado: o cliente apaga o cookie por fetch e
 * recarrega o mesmo caminho (o login), sem navegar para /api
 * (isso no iOS sai do modo app).
 */

import { NextResponse } from "next/server";
import { COOKIE_PAINEL_SESSAO } from "@/constants/rotasAcesso";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function POST() {
  const resp = new NextResponse(null, {
    status: 204,
    headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
  resp.cookies.set(COOKIE_PAINEL_SESSAO, "", {
    path: "/",
    maxAge: 0,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
  });
  return resp;
}
