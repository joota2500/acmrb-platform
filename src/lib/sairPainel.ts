"use client";

/**
 * Saída do painel — encerra a sessão e volta ao login.
 * No app instalado, recarrega o mesmo caminho (sem passar por /api),
 * para o iOS não tratar a saída como navegação fora do app.
 * No navegador, o servidor redireciona ao login secreto (o endereço
 * não entra no pacote JS).
 */

import { supabase } from "@/lib/supabase";
import { ROTA_VOLTAR_LOGIN_ADMIN } from "@/constants/rotasAcesso";
import { encerrarSessaoPainelNoServidor, estaNoCaminhoDoApp, recarregarCaminhoAtual } from "@/lib/appPainelPwa";

export const SINAL_SAINDO_PAINEL = "acmrb-saindo-painel";

export async function sairDoPainel() {
  try {
    sessionStorage.setItem(SINAL_SAINDO_PAINEL, "1");
  } catch {
    /* ignore */
  }
  await supabase.auth.signOut();
  const noApp = estaNoCaminhoDoApp();
  await encerrarSessaoPainelNoServidor();
  if (noApp) {
    recarregarCaminhoAtual();
    return;
  }
  window.location.replace(ROTA_VOLTAR_LOGIN_ADMIN);
}
