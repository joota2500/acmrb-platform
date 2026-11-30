/**
 * API — Cópia dos dados da pessoa logada (LGPD)
 * POST /api/conta/dados  (token da sessão)
 * Devolve um JSON com o perfil, pedidos de coleta e mensagens.
 * A chave do servidor não sai daqui. Nada é escrito no log com dado completo.
 */

import { NextResponse } from "next/server";
import { clienteServidor, erro } from "@/lib/supabaseServidor";
import { limitarRota } from "@/lib/segurancaServidor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const bloqueio = await limitarRota(req, "conta-dados", 8, 3600);
  if (bloqueio) return bloqueio;

  const admin = clienteServidor();
  if (!admin) return erro("Não foi possível atender agora. Tente de novo em instantes.", 500);

  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return erro("Sessão ausente. Entre novamente.", 401);
  const { data, error } = await admin.auth.getUser(token);
  const user = data.user;
  if (error || !user) return erro("Sessão inválida ou expirada. Entre novamente.", 401);

  const { data: ehAdmin } = await admin.from("admins").select("id").eq("auth_user_id", user.id).maybeSingle();
  if (ehAdmin) return erro("Administradores gerenciam a conta pelo painel, não por aqui.", 403);

  const colunas = "nome, email, telefone, cidade, bairro, contato_preferido, data_nascimento, created_at, updated_at, consentimento_em";
  const tentativa = await admin.from("visitantes").select(colunas).eq("auth_user_id", user.id).maybeSingle();
  let perfil: Record<string, unknown> | null = tentativa.error ? null : (tentativa.data as Record<string, unknown> | null);
  if (!perfil) {
    const simples = await admin
      .from("visitantes")
      .select("nome, email, telefone, cidade, bairro, contato_preferido, data_nascimento, created_at, updated_at")
      .eq("auth_user_id", user.id)
      .maybeSingle();
    perfil = simples.data as Record<string, unknown> | null;
  }

  const { data: coletas } = await admin
    .from("coleta_solicitacoes")
    .select("id, endereco, bairro, materiais, quantidade, data_preferida, periodo, observacoes, status, created_at")
    .eq("auth_user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(200);

  const ids = (coletas ?? []).map((c: { id: string }) => c.id);
  const { data: msgsColeta } = ids.length
    ? await admin.from("coleta_mensagens").select("solicitacao_id, autor_tipo, autor_nome, texto, created_at").in("solicitacao_id", ids).order("created_at", { ascending: true }).limit(2000)
    : { data: [] as unknown[] };

  const { data: conversa } = await admin.from("chat_conversas").select("id").eq("auth_user_id", user.id).maybeSingle();
  const { data: msgsChat } = conversa
    ? await admin.from("chat_mensagens").select("autor_tipo, autor_nome, texto, created_at").eq("conversa_id", conversa.id).order("created_at", { ascending: true }).limit(2000)
    : { data: [] as unknown[] };

  return NextResponse.json({
    gerado_em: new Date().toISOString(),
    titular: { email: user.email, conta_desde: user.created_at },
    perfil: perfil ?? null,
    pedidos_de_coleta: coletas ?? [],
    mensagens_das_coletas: msgsColeta ?? [],
    mensagens_do_chat: msgsChat ?? [],
  });
}
