"use client";

/**
 * App do painel na tela inicial (iOS/Android)
 * ------------------------------------------------------------
 * No iPhone, o app instalado trata como "fora do app" qualquer
 * navegação que saia do caminho do start_url (o login secreto),
 * mesmo com scope "/" no manifesto. Por isso, dentro do app,
 * o painel continua nesse mesmo caminho (o middleware reescreve
 * para /admin por baixo). No navegador comum, segue /admin.
 * O endereço secreto nunca é gravado aqui: usamos o pathname atual.
 */

export function ehAppInstalado(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  if (nav.standalone === true) return true;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches
  );
}

/** Caminho para navegar no painel: o da barra no app instalado, /admin fora dele. */
export function caminhoDoPainel(): string {
  if (typeof window === "undefined") return "/admin";
  if (ehAppInstalado()) {
    const p = window.location.pathname.replace(/\/+$/, "") || "/";
    if (p !== "/admin" && p !== "/admin/login") return p;
  }
  return "/admin";
}

/** Estamos no app instalado, ainda no caminho do login (não em /admin). */
export function estaNoCaminhoDoApp(): boolean {
  if (typeof window === "undefined") return false;
  if (!ehAppInstalado()) return false;
  const p = window.location.pathname.replace(/\/+$/, "") || "/";
  return p !== "/admin" && p !== "/admin/login" && p !== "/";
}

export async function encerrarSessaoPainelNoServidor(): Promise<void> {
  try {
    await fetch("/api/pwa/sair-sessao-painel", { method: "POST", credentials: "same-origin" });
  } catch {
    /* ignore */
  }
}

/** Recarrega o endereço atual (relativo, mesma origem). */
export function recarregarCaminhoAtual(): void {
  const caminho = `${window.location.pathname}${window.location.search}` || "/";
  window.location.replace(caminho);
}
