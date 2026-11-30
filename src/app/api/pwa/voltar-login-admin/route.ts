/**
 * Volta ao login do painel depois do logout
 * ------------------------------------------------------------
 * Lê o cookie "admin" | "deus" (sem o endereço) e redireciona para
 * o caminho secreto correspondente, lido da env no servidor.
 * Se o cookie não existir, usa o login de admin; se este não estiver
 * configurado, o do ADM DEUS; se nenhum, a home.
 * O endereço secreto não é escrito na resposta em JSON nem em log.
 */

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { COOKIE_PAINEL_ENTRADA, rotaSecreta } from "@/constants/rotasAcesso";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const marcador = (await cookies()).get(COOKIE_PAINEL_ENTRADA)?.value;
  const admin = rotaSecreta(process.env.ROTA_SECRETA_ADMIN);
  const deus = rotaSecreta(process.env.ROTA_SECRETA_DEUS);
  const caminho =
    marcador === "deus" && deus ? deus : marcador === "admin" && admin ? admin : admin ?? deus ?? "/";

  const resp = NextResponse.redirect(new URL(caminho, req.url), 303);
  resp.headers.set("Cache-Control", "no-store");
  resp.headers.set("X-Robots-Tag", "noindex, nofollow");
  return resp;
}
