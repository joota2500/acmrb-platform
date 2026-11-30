/**
 * API — Excluir a própria conta de visitante (LGPD)
 * POST /api/conta/excluir  { senha }  com o token da sessão.
 * Confere a senha, apaga fotos privadas, remove o usuário do Auth
 * (o perfil e o histórico caem por CASCADE) e nunca devolve a chave
 * do servidor. Contas de administrador não podem ser apagadas por aqui.
 */

import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { clienteServidor, erro, senhaConfere } from "@/lib/supabaseServidor";
import { limitarRota } from "@/lib/segurancaServidor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function apagarFotos(admin: SupabaseClient, authId: string) {
  try {
    const { data } = await admin.storage.from("coletas").list(authId, { limit: 1000 });
    const arquivos = (data ?? []).map((f) => `${authId}/${f.name}`);
    if (arquivos.length) await admin.storage.from("coletas").remove(arquivos);
  } catch {
    /* sem fotos ou sem bucket: segue */
  }
}

export async function POST(req: Request) {
  const bloqueio = await limitarRota(req, "conta-excluir", 5, 3600);
  if (bloqueio) return bloqueio;

  const admin = clienteServidor();
  if (!admin) return erro("Não foi possível atender agora. Tente de novo em instantes.", 500);

  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return erro("Sessão ausente. Entre novamente.", 401);
  const { data, error } = await admin.auth.getUser(token);
  const user = data.user;
  if (error || !user?.email) return erro("Sessão inválida ou expirada. Entre novamente.", 401);

  const { data: adminPorId } = await admin.from("admins").select("id").eq("auth_user_id", user.id).maybeSingle();
  const { data: adminPorEmail } = await admin.from("admins").select("id").ilike("email", user.email.replace(/[\\%_]/g, (c) => `\\${c}`)).maybeSingle();
  if (adminPorId || adminPorEmail) return erro("Contas de administrador não são excluídas por aqui. Fale com o responsável pelo painel.", 403);

  const corpo = (await req.json().catch(() => null)) as { senha?: string } | null;
  const senha = typeof corpo?.senha === "string" ? corpo.senha : "";
  if (!senha) return erro("Informe sua senha para confirmar a exclusão.", 400);

  const ok = await senhaConfere(user.email, senha);
  if (!ok) return erro("Senha incorreta. A conta não foi alterada.", 403);

  await apagarFotos(admin, user.id);
  const { error: apagar } = await admin.auth.admin.deleteUser(user.id);
  if (apagar) {
    return erro("Não foi possível excluir a conta agora. Tente de novo ou fale com a ACMRB pelo e-mail do site.", 500);
  }

  return NextResponse.json({ ok: true });
}
