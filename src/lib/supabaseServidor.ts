/**
 * Supabase no SERVIDOR (service role) + utilitários das rotas /api/admin
 * ------------------------------------------------------------
 * NUNCA importe este arquivo em componentes "use client": a chave
 * SUPABASE_SERVICE_ROLE_KEY ignora todas as regras de segurança (RLS).
 * Ela não tem o prefixo NEXT_PUBLIC_, então o Next não a envia ao
 * navegador.
 */

import { NextResponse } from "next/server";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { hashDoIp, limitar, respostaLimite } from "@/lib/segurancaServidor";

export const MSG_SEM_CHAVE =
  "A chave secreta do servidor (SUPABASE_SERVICE_ROLE_KEY) não está configurada. " +
  "No seu computador: coloque-a no arquivo .env.local e reinicie o npm run dev. " +
  "No site publicado: Vercel → Settings → Environment Variables, adicione a mesma variável " +
  "(sem NEXT_PUBLIC no nome) e faça um novo Deploy. A chave está em Supabase → Project Settings → API Keys " +
  "(\"service_role\" ou \"secret\").";

const semSessao = { auth: { persistSession: false, autoRefreshToken: false } };

/** Retorna o cliente admin ou null se a chave não estiver configurada */
export function clienteServidor(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !chave) return null;
  return createClient(url, chave, semSessao);
}

export const erro = (mensagem: string, status: number) =>
  NextResponse.json({ erro: mensagem }, { status });

export interface AdminLogado {
  id: string;
  email: string;
  role: "deus" | "admin";
  auth_user_id: string | null;
  authId: string;
}

/**
 * Valida o token (Authorization: Bearer ...) e confere na tabela admins
 * que o usuário é um administrador ativo. Com somenteDeus, exige o deus.
 */
/** Resultado de autorizar: ou a resposta de erro, ou o cliente + quem chamou */
type Autorizacao =
  | { resposta: NextResponse; admin?: undefined; ator?: undefined }
  | { resposta?: undefined; admin: SupabaseClient; ator: AdminLogado };

/** Lê a reivindicação "aal" do token já validado pelo getUser (sem revalidar a assinatura). */
export function aalDoAccessToken(token: string): string | null {
  try {
    const parte = token.split(".")[1];
    if (!parte) return null;
    const json = Buffer.from(parte, "base64url").toString("utf8");
    const p = JSON.parse(json) as { aal?: unknown };
    return typeof p.aal === "string" ? p.aal : null;
  } catch {
    return null;
  }
}

export type OpcoesAutorizar = { exigirAal2?: boolean };

export async function autorizar(req: Request, somenteDeus = false, opcoes: OpcoesAutorizar = {}): Promise<Autorizacao> {
  const exigirAal2 = opcoes.exigirAal2 !== false;
  const admin = clienteServidor();
  // Mensagem detalhada só no log; a resposta ao cliente é genérica.
  if (!admin) {
    console.error("[autorizar] chave do servidor ausente.");
    return { resposta: erro("Não foi possível atender agora. Tente de novo em instantes.", 500) };
  }

  // Limite de uso das rotas do painel: 120 chamadas por minuto por rede
  const ip = hashDoIp(req);
  if (ip) {
    const lim = await limitar(admin, `admin:${ip}`, 120, 60);
    if (!lim.permitido) return { resposta: respostaLimite(lim.restanteSeg) };
  }

  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return { resposta: erro("Sessão ausente. Entre novamente.", 401) };

  const { data, error } = await admin.auth.getUser(token);
  const email = data.user?.email;
  if (error || !email || !data.user) return { resposta: erro("Sessão inválida ou expirada. Entre novamente.", 401) };

  // Depois do login com senha a sessão ainda está em aal1; as rotas do
  // painel (exceto a conferência inicial) pedem o autenticador (aal2).
  if (exigirAal2 && aalDoAccessToken(token) === "aal1") {
    return { resposta: erro("Confirme o código do autenticador para continuar.", 403) };
  }

  // Limite também por conta (além do limite por rede acima)
  const limConta = await limitar(admin, `admin:uid:${data.user.id}`, 180, 60);
  if (!limConta.permitido) return { resposta: respostaLimite(limConta.restanteSeg) };

  const { data: linha } = await admin
    .from("admins")
    .select("id, email, role, auth_user_id")
    .ilike("email", email.replace(/[\\%_]/g, (c) => `\\${c}`)) // escapa curingas: "_" valeria "qualquer letra"
    .eq("ativo", true)
    .maybeSingle();

  if (!linha) return { resposta: erro("Acesso permitido apenas para administradores ativos.", 403) };
  if (somenteDeus && linha.role !== "deus")
    return { resposta: erro("Somente o administrador deus pode fazer isso.", 403) };

  return { admin, ator: { ...linha, authId: data.user.id } as AdminLogado };
}

/** Grava na auditoria; falha aqui não derruba a ação principal */
export async function auditar(
  admin: SupabaseClient,
  ator: string,
  acao: string,
  alvo: string | null,
  detalhes: Record<string, unknown> = {},
) {
  const { error } = await admin.from("admin_auditoria").insert({ ator_email: ator, acao, alvo_email: alvo, detalhes });
  if (error) console.warn("[auditoria] não gravou:", error.message);
}

/**
 * Confere a senha atual sem criar sessão no servidor.
 * Usa a chave do servidor de propósito: com o CAPTCHA ligado no Supabase,
 * um login feito pelo servidor não tem como passar o "não sou um robô".
 * Só é chamada depois de autorizar() (admin logado + limite de uso).
 */
export async function senhaConfere(email: string, senha: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!chave) return false;
  const c = createClient(url, chave, semSessao);
  const { data, error } = await c.auth.signInWithPassword({ email, password: senha });
  if (data.session) await c.auth.signOut({ scope: "local" }).catch(() => {});
  return !error;
}

/** Senha forte: 8+ caracteres com maiúscula, minúscula e número */
export const senhaForte = (s: string) =>
  s.length >= 8 && /[A-Z]/.test(s) && /[a-z]/.test(s) && /\d/.test(s);

export const emailValido = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

/** Acha o id do usuário no Auth (usa auth_user_id; se faltar, busca por e-mail) */
export async function idAuth(admin: SupabaseClient, linha: { auth_user_id?: string | null; email: string }) {
  if (linha.auth_user_id) return linha.auth_user_id;
  const { data } = await admin.auth.admin.listUsers({ perPage: 1000 });
  return data?.users.find((u) => u.email?.toLowerCase() === linha.email.toLowerCase())?.id ?? null;
}

/** E-mail já usado por outro admin ou outra conta do Auth? */
export async function emailEmUso(admin: SupabaseClient, email: string, ignorarAuthId?: string | null) {
  const { data: a } = await admin.from("admins").select("id").ilike("email", email).maybeSingle();
  if (a) return true;
  const { data } = await admin.auth.admin.listUsers({ perPage: 1000 });
  return !!data?.users.some((u) => u.email?.toLowerCase() === email && u.id !== ignorarAuthId);
}

/**
 * Troca o e-mail no Auth E na tabela admins juntos. Se a segunda parte
 * falhar, desfaz a primeira — assim o acesso ao painel nunca se perde.
 * O e-mail é trocado direto (email_confirm), sem link de confirmação,
 * porque com confirmação o Auth só mudaria depois do clique e a tabela
 * admins ficaria fora de sincronia. A senha atual já foi exigida antes.
 */
export async function trocarEmail(
  admin: SupabaseClient,
  linha: { id: string; email: string; auth_user_id: string | null },
  novo: string,
) {
  const authId = await idAuth(admin, linha);
  if (!authId) return "Usuário de acesso não encontrado.";

  const r1 = await admin.auth.admin.updateUserById(authId, { email: novo, email_confirm: true });
  if (r1.error) return "Não foi possível trocar o e-mail de acesso.";

  const r2 = await admin.from("admins").update({ email: novo, auth_user_id: authId }).eq("id", linha.id);
  if (r2.error) {
    await admin.auth.admin.updateUserById(authId, { email: linha.email, email_confirm: true });
    return "Não foi possível atualizar o cadastro; nada foi alterado.";
  }
  return null;
}
