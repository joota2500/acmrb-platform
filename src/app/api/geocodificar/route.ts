/**
 * API — Geocodificação gratuita (GET /api/geocodificar)
 * ------------------------------------------------------------
 * Parâmetros: q (texto livre) e/ou logradouro, numero, bairro, cidade,
 * uf, cep. Responde { resultados: [{ lat, lng, nome, fonte, precisao }] }
 * ordenados do mais preciso para o menos preciso.
 * Roda no servidor para evitar CORS e identificar a aplicação no
 * Nominatim (User-Agent). Cache em memória e limite de 20 req/min por IP.
 * Usado pelo painel e pelo agendamento de coleta (pessoa logada).
 * Exige sessão (token Bearer). Sem login responde 401.
 */

import { NextResponse } from "next/server";
import { excedeuLimite, geocodificar, ROTULO_PRECISAO } from "@/utils/geocodificacao";
import { limitarRota } from "@/lib/segurancaServidor";
import { clienteServidor } from "@/lib/supabaseServidor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ erro: "Entre na sua conta para buscar o endereço." }, { status: 401 });
  const sb = clienteServidor();
  if (!sb) return NextResponse.json({ erro: "Não foi possível atender agora." }, { status: 500 });
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data.user) return NextResponse.json({ erro: "Sessão inválida ou expirada. Entre novamente." }, { status: 401 });

  // Limite compartilhado entre todas as instâncias (banco)
  const bloqueio = await limitarRota(req, "geocodificar", 40, 60);
  if (bloqueio) return bloqueio;
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
  if (excedeuLimite(ip)) {
    return NextResponse.json({ erro: "Muitas buscas seguidas. Aguarde um minuto e tente de novo." }, { status: 429 });
  }
  const u = new URL(req.url);
  const p = (k: string) => (u.searchParams.get(k) ?? "").slice(0, 200);
  const consulta = { q: p("q"), logradouro: p("logradouro"), numero: p("numero"), bairro: p("bairro"), cidade: p("cidade"), uf: p("uf"), cep: p("cep") };
  if ((consulta.q + consulta.logradouro + consulta.bairro + consulta.cep).trim().length < 3) {
    return NextResponse.json({ erro: "Informe um endereço, bairro ou CEP." }, { status: 400 });
  }
  try {
    const { resultados, consultados } = await geocodificar(consulta);
    return NextResponse.json(
      { resultados: resultados.map((r) => ({ ...r, rotulo_precisao: ROTULO_PRECISAO[r.precisao] })), consultados },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json({ erro: "Serviços de mapa indisponíveis agora." }, { status: 502 });
  }
}
