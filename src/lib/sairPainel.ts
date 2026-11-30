"use client";

/**
 * Saída do painel — encerra a sessão e pede ao servidor para voltar
 * ao login secreto (o endereço não entra no pacote JS).
 */

import { supabase } from "@/lib/supabase";
import { ROTA_VOLTAR_LOGIN_ADMIN } from "@/constants/rotasAcesso";

export const SINAL_SAINDO_PAINEL = "acmrb-saindo-painel";

export async function sairDoPainel() {
  try {
    sessionStorage.setItem(SINAL_SAINDO_PAINEL, "1");
  } catch {
    /* ignore */
  }
  await supabase.auth.signOut();
  window.location.replace(ROTA_VOLTAR_LOGIN_ADMIN);
}
