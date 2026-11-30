/**
 * Atalhos do MFA (app autenticador) no painel
 * ------------------------------------------------------------
 * Um único fator TOTP verificado por conta. Antes de cadastrar um
 * novo, apaga só os cadastros inacabados (unverified). Se já existir
 * um verificado, o login pede só o código — nunca cria o segundo.
 */

import { supabase } from "@/lib/supabase";

type FatorTotp = {
  id: string;
  status: "verified" | "unverified" | string;
  factor_type: string;
  created_at?: string;
};

export type ListaFatores = {
  all: FatorTotp[];
  totp: FatorTotp[];
};

/** Junta os TOTP verificados de `totp` e de `all` (a lista `totp` do cliente só traz os verificados). */
export function totpVerificados(lista: ListaFatores | null | undefined): FatorTotp[] {
  if (!lista) return [];
  const mapa = new Map<string, FatorTotp>();
  for (const f of lista.totp) {
    if (f.status === "verified") mapa.set(f.id, f);
  }
  for (const f of lista.all) {
    if (f.factor_type === "totp" && f.status === "verified") mapa.set(f.id, f);
  }
  return [...mapa.values()].sort((a, b) => (a.created_at ?? "").localeCompare(b.created_at ?? ""));
}

export async function listarFatores(): Promise<{ lista: ListaFatores | null; erro: string | null }> {
  const { data, error } = await supabase.auth.mfa.listFactors();
  if (error || !data) return { lista: null, erro: mensagemErroMfa(error, "listar") };
  return { lista: { all: data.all ?? [], totp: data.totp ?? [] }, erro: null };
}

/** Apaga só fatores ainda não confirmados (não mexe nos já verificados). */
export async function limparNaoVerificados(lista: ListaFatores): Promise<string | null> {
  for (const f of lista.all) {
    if (f.status === "verified") continue;
    const { error } = await supabase.auth.mfa.unenroll({ factorId: f.id });
    if (error) return mensagemErroMfa(error, "limpar");
  }
  return null;
}

export async function renovarSessaoMfa() {
  await supabase.auth.refreshSession();
}

/** Traduz erros do Supabase Auth para o visitante (sem jargão técnico). */
export function mensagemErroMfa(erro: { code?: string; message?: string } | null | undefined, contexto: "listar" | "verificar" | "cadastrar" | "limpar"): string {
  const cod = (erro?.code ?? "").toLowerCase();
  const msg = (erro?.message ?? "").toLowerCase();
  const texto = `${cod} ${msg}`;

  if (/invalid.?code|verification_failed|incorrect|wrong.?code|invalid.?totp/.test(texto)) {
    return "Código inválido. Confira o Google Authenticator no iPhone (use a conta da ACMRB) e o horário do celular.";
  }
  if (/expired|expir/.test(texto)) {
    return "Este código expirou. Espere o próximo código de 6 dígitos no app e tente de novo.";
  }
  if (/factor.?not.?found|doesn't exist|does not exist|mfa_factor_not_found/.test(texto)) {
    return "Não encontramos o autenticador desta conta. Toque em “Tentar de novo”. Se continuar, use a limpeza descrita em docs/mfa-limpeza.sql e cadastre de novo.";
  }
  if (/friendly.?name|name.?already|already.?in.?use|mfa_factor_name_conflict/.test(texto)) {
    return "Já existe um cadastro de autenticador com este nome. Toque em “Tentar de novo” para limpar os cadastros inacabados.";
  }
  if (/already.?exists|factor.?already|maximum|too many|limit/.test(texto)) {
    return "Esta conta já tem autenticador (ou há cadastros inacabados atrapalhando). Toque em “Tentar de novo”. Se já usa o Google Authenticator, o painel deve só pedir o código — não cadastre outro.";
  }
  if (contexto === "verificar") {
    return "Código inválido ou expirado. Confira o app autenticador e o horário do celular.";
  }
  if (contexto === "cadastrar") {
    return "Não foi possível começar o cadastro. Confira se o MFA está ligado no Supabase (Authentication → MFA) e tente de novo.";
  }
  if (contexto === "limpar") {
    return "Não foi possível limpar um cadastro inacabado do autenticador. Tente de novo ou saia e entre outra vez.";
  }
  return "Não foi possível verificar a segurança agora. Tente de novo, sem sair da conta.";
}
