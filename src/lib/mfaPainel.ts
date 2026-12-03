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

/**
 * Ordem para tentar o código: o cadastro mais recente primeiro
 * (geralmente é o do app que a pessoa está usando agora), depois os
 * mais antigos. Só fatores TOTP já confirmados.
 */
export function fatoresParaTentar(lista: ListaFatores | null | undefined): FatorTotp[] {
  return totpVerificados(lista)
    .slice()
    .sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? ""));
}

/** Se este erro for "código errado / expirado / fator sumiu", vale tentar o próximo autenticador da conta. */
export function deveTentarProximoFator(erro: { code?: string; message?: string } | string | null | undefined): boolean {
  const texto = typeof erro === "string"
    ? erro.toLowerCase()
    : `${erro?.code ?? ""} ${erro?.message ?? ""}`.toLowerCase();
  return /invalid.?code|verification_failed|incorrect|wrong.?code|invalid.?totp|expired|expir|factor.?not.?found|doesn't exist|does not exist|mfa_factor_not_found|código inválido|expirou|não encontramos o autenticador/.test(texto);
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

/** Só os 6 dígitos do código (sem espaços ou traços). */
export function soDigitosDoCodigo(valor: string): string {
  return valor.replace(/\D/g, "").slice(0, 6);
}

/**
 * Cria o desafio do fator (o id devolvido pelo enroll ou o verificado)
 * e confirma com esse challengeId + código. Depois renova a sessão
 * e confere se o nível ficou aal2.
 */
export async function desafiarEConfirmar(factorId: string, codigoBruto: string): Promise<{ ok: true; precisaRevalidar?: boolean } | { ok: false; erro: string }> {
  const codigo = soDigitosDoCodigo(codigoBruto);
  if (!/^\d{6}$/.test(codigo)) {
    return { ok: false, erro: "Digite o código de 6 dígitos." };
  }
  const { data: desafio, error: erroDesafio } = await supabase.auth.mfa.challenge({ factorId });
  if (erroDesafio || !desafio?.id) {
    return { ok: false, erro: mensagemErroMfa(erroDesafio, "verificar") };
  }
  const { error: erroVerificar } = await supabase.auth.mfa.verify({
    factorId,
    challengeId: desafio.id,
    code: codigo,
  });
  if (erroVerificar) {
    return { ok: false, erro: mensagemErroMfa(erroVerificar, "verificar") };
  }
  await renovarSessaoMfa();
  let aal = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal.data?.currentLevel !== "aal2") {
    await renovarSessaoMfa();
    aal = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  }
  if (aal.error) {
    return { ok: false, erro: mensagemErroMfa(aal.error, "listar") };
  }
  // O fator já foi confirmado; se o JWT ainda não veio como aal2,
  // o portão reavalia e pede o código de novo em vez de ficar no QR.
  if (aal.data?.currentLevel !== "aal2") {
    return { ok: true, precisaRevalidar: true };
  }
  return { ok: true };
}

/**
 * Tenta o mesmo código em cada fator verificado (o mais novo primeiro).
 * Assim, se a conta tiver dois autenticadores, o código do app atual
 * não é recusado só porque o cadastro antigo veio primeiro na lista.
 */
export async function confirmarCodigoNosFatores(
  fatores: FatorTotp[],
  codigoBruto: string,
): Promise<{ ok: true; precisaRevalidar?: boolean } | { ok: false; erro: string }> {
  const codigo = soDigitosDoCodigo(codigoBruto);
  if (!/^\d{6}$/.test(codigo)) {
    return { ok: false, erro: "Digite o código de 6 dígitos." };
  }
  if (fatores.length === 0) {
    return { ok: false, erro: "Não encontramos um autenticador confirmado nesta conta. Você pode cadastrar o Google Authenticator agora." };
  }
  let ultimoErro = "Código inválido. Confira o Google Authenticator no iPhone (use a conta da ACMRB) e o horário do celular.";
  for (const fator of fatores) {
    const resultado = await desafiarEConfirmar(fator.id, codigo);
    if (resultado.ok) return resultado;
    ultimoErro = resultado.erro;
    if (!deveTentarProximoFator(resultado.erro)) return resultado;
  }
  if (fatores.length > 1) {
    return {
      ok: false,
      erro:
        ultimoErro +
        " Esta conta tem mais de um autenticador cadastrado; se o código do iPhone estiver certo, o cadastro antigo pode estar na frente. Peça a limpeza em docs/mfa-limpeza.sql e cadastre de novo só o Google Authenticator.",
    };
  }
  return { ok: false, erro: ultimoErro };
}

