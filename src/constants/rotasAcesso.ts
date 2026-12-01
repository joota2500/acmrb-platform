/**
 * Rotas das telas de login do painel
 * ------------------------------------------------------------
 * O repositório é público, então os endereços secretos de login NÃO
 * ficam no código: eles vêm das variáveis de ambiente (só do servidor)
 *   ROTA_SECRETA_ADMIN → login dos administradores (admin ou deus)
 *   ROTA_SECRETA_DEUS  → login só do ADM DEUS
 * (coloque no .env.local e na Vercel, ex.: ROTA_SECRETA_ADMIN=painel-x7k2q9)
 * O middleware (src/middleware.ts) leva esses endereços para as páginas
 * internas abaixo, que dão 404 se alguém digitar direto.
 * Nenhuma página do site mostra link para estas telas.
 * VISITANTE: /login (rejeita contas de administrador).
 */

/** Páginas que de fato existem em src/app (não são digitadas por ninguém) */
export const ROTA_INTERNA_ADMIN = "/admin/login";
export const ROTA_INTERNA_DEUS = "/acesso-interno-deus";

/** Cabeçalho interno: o middleware manda o endereço original (o da barra)
 * para o layout, que monta o link do manifesto do painel. Não é uma env pública. */
export const CABECALHO_CAMINHO_INSTALACAO = "x-acmrb-caminho-instalacao";

/** Cookie httpOnly: "admin" ou "deus" (nunca o endereço secreto). Serve para o logout
 * voltar ao login certo e para o manifesto do painel em /admin. */
export const COOKIE_PAINEL_ENTRADA = "acmrb_painel_entrada";
/** Cookie httpOnly: "1" depois do login conferido no servidor. No caminho
 * secreto, o middleware usa isto para mostrar o painel (e não o login),
 * sem trocar a URL — no iOS, sair desse caminho abre a barra do Safari. */
export const COOKIE_PAINEL_SESSAO = "acmrb_painel_sessao";
/** Rota de saída do painel: o servidor redireciona ao login secreto. */
export const ROTA_VOLTAR_LOGIN_ADMIN = "/api/pwa/voltar-login-admin";

/** Lê o endereço secreto da env (só no servidor). Vazio = login desligado */
export function rotaSecreta(valor: string | undefined): string | null {
  const limpo = (valor ?? "").trim().replace(/^\/+|\/+$/g, "");
  return /^[a-z0-9-]{6,60}$/i.test(limpo) ? `/${limpo}` : null;
}
