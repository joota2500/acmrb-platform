/**
 * API — Confere o limite de uso de uma ação (POST /api/seguranca/limite)
 * ------------------------------------------------------------
 * Usada antes de enviar mensagem, pedir coleta etc. Conta por conta
 * logada e, se não houver login, por rede (hash do IP). Reaproveita
 * a função rate_limit_hit já existente no banco.
 * Corpo: { acao: "coleta" | "mensagem" | "contato" }
 * Resposta 200 { ok: true } ou 429 { mensagem, segundos, erro }.
 */

import { NextResponse } from "next/server";
import { clienteServidor } from "@/lib/supabaseServidor";
import { hashDoIp, idUsuarioDoPedido, limitar, respostaLimite } from "@/lib/segurancaServidor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ACOES: Record<string, { max: number; janelaSeg: number }> = {
  coleta: { max: 10, janelaSeg: 3600 },
  mensagem: { max: 40, janelaSeg: 300 },
  contato: { max: 15, janelaSeg: 3600 },
};

export async function POST(req: Request) {
  const corpo = (await req.json().catch(() => null)) as { acao?: string } | null;
  const regra = ACOES[corpo?.acao ?? ""];
  if (!regra) return NextResponse.json({ erro: "Ação inválida." }, { status: 400 });

  const admin = clienteServidor();
  if (!admin) return NextResponse.json({ ok: true });

  const uid = await idUsuarioDoPedido(req);
  const ip = hashDoIp(req);
  const chave = uid ? `${corpo!.acao}:uid:${uid}` : ip ? `${corpo!.acao}:ip:${ip}` : null;
  if (!chave) return NextResponse.json({ ok: true });

  const r = await limitar(admin, chave, regra.max, regra.janelaSeg);
  if (!r.permitido) return respostaLimite(r.restanteSeg);
  return NextResponse.json({ ok: true });
}
