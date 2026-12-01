/**
 * API — Confere, NO SERVIDOR, quem acabou de entrar no painel
 * ------------------------------------------------------------
 * POST { exigir: "admin" | "deus" }  (com o token da sessão)
 * Usa o mesmo autorizar() das demais rotas /api/admin: valida o token,
 * confere em admins se a conta está ativa e, com "deus", se role = deus.
 * Responde { ok: true, role } ou o erro (401/403/429). As telas de login
 * (/admin/login e o login do ADM DEUS) usam isto e, se falhar, fazem
 * signOut e mostram uma mensagem genérica.
 */

import { NextResponse } from "next/server";
import { autorizar } from "@/lib/supabaseServidor";
import { COOKIE_PAINEL_SESSAO } from "@/constants/rotasAcesso";
import { opcoesCookieSessaoPainel, valorCookieSessaoPainel } from "@/lib/cookieSessaoPainel";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const corpo = await req.json().catch(() => ({}));
  const r = await autorizar(req, corpo?.exigir === "deus", { exigirAal2: false });
  if (r.resposta) return r.resposta;
  const resp = NextResponse.json({ ok: true, role: r.ator.role }, { headers: { "Cache-Control": "no-store" } });
  resp.cookies.set(COOKIE_PAINEL_SESSAO, await valorCookieSessaoPainel(), opcoesCookieSessaoPainel(60 * 60 * 24 * 180));
  return resp;
}
