/**
 * Capacitor — app de celular da ACMRB
 * ------------------------------------------------------------
 * O site é Next.js com servidor e API (não é exportação estática).
 * Por isso o aplicativo abre o endereço publicado num WebView,
 * em vez de empacotar os arquivos do `next build`.
 *
 * Endereço padrão: https://acmrb-platform.vercel.app
 * Se o domínio oficial mudar, atualize `server.url` aqui.
 *
 * As pastas android/ e ios/ não entram no git: o João gera depois
 * com Android Studio / Xcode (passo a passo em docs/APP-CELULAR.md).
 * Esta configuração não altera o middleware, o login do painel
 * nem o PWA do site.
 */

import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "br.org.acmrb.app",
  appName: "ACMRB",
  // pasta que já existe no projeto; com server.url o app carrega o site publicado
  webDir: "public",
  server: {
    url: "https://acmrb-platform.vercel.app",
    androidScheme: "https",
  },
};

export default config;
