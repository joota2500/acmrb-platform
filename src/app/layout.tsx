import "@/app/globals.css";

import { AuthProvider } from "@/contexts/AuthContext";
import ProvedorConsulta from "@/components/providers/ProvedorConsulta";
import RastreadorVisitante from "@/components/rastreio/RastreadorVisitante";
import ExtrasVisitante from "@/components/conta/ExtrasVisitante";
import GuardaAparelho from "@/components/bloqueio/GuardaAparelho";
import RastreadorAcessos from "@/components/rastreio/RastreadorAcessos";
import { Avisos } from "@/components/ui/Toast";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { DicasFlutuantes } from "@/components/ui/Tooltip";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { siteUrl } from "@/lib/siteUrl";
import { DESCRICAO_PADRAO, IMAGEM_PADRAO, NOME_MARCA, NOME_OFICIAL, PALAVRAS_CHAVE, SIGLA, TITULO_PADRAO } from "@/lib/seo";
import RegistrarSW from "@/components/pwa/RegistrarSW";
import InstalarApp from "@/components/pwa/InstalarApp";

// Fonte do site (baixada pelo próprio Next, sem pedir nada ao Google no navegador)
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

/**
 * Metadata global (vale para todas as páginas; cada página pode sobrescrever)
 * - metadataBase: transforma caminhos como "/quem-somos" em endereços completos
 * - verification: código do Google Search Console (variável GOOGLE_SITE_VERIFICATION)
 */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: TITULO_PADRAO,
    template: `%s | ${SIGLA} ${NOME_MARCA}`,
  },
  description: DESCRICAO_PADRAO,
  applicationName: `${SIGLA} ${NOME_MARCA}`,
  manifest: "/manifest.webmanifest",
  authors: [{ name: SIGLA }],
  creator: NOME_OFICIAL,
  publisher: NOME_OFICIAL,
  keywords: PALAVRAS_CHAVE,
  category: "Meio ambiente e reciclagem",
  formatDetection: { telephone: true, email: true, address: true },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: `${SIGLA} ${NOME_MARCA}`,
    title: TITULO_PADRAO,
    description: DESCRICAO_PADRAO,
    images: [IMAGEM_PADRAO],
  },
  twitter: {
    card: "summary_large_image",
    title: TITULO_PADRAO,
    description: DESCRICAO_PADRAO,
    images: [IMAGEM_PADRAO.url],
  },
  // ícone da tela inicial no iPhone (o arquivo app/apple-icon.png também é incluído automaticamente)
  appleWebApp: { capable: true, title: "ACMRB", statusBarStyle: "default" },
  other: { "apple-mobile-web-app-capable": "yes" },
  // código de verificação do Google Search Console (opcional; defina na Vercel)
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export const viewport: Viewport = {
  themeColor: "#2e5e4e", // --color-brand (barra do navegador / PWA)
  // o site foi desenhado no tema claro; o modo escuro do sistema pintava o fundo de preto
  // e deixava o texto cinza (tokens text-ink), difícil de ler
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // sem maximumScale / userScalable=false: a pessoa continua podendo ampliar a tela
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={inter.variable} suppressHydrationWarning>
      <body className="antialiased bg-surface-alt text-ink">
        <ProvedorConsulta>
        <AuthProvider>
          {children}
          {/* Atividade de visitantes logados (só para o painel do deus) */}
          <RastreadorVisitante />
          {/* Contagem anônima de visitas (todos os acessos). Sem banner: a explicação fica em /privacidade (link no rodapé) */}
          <RastreadorAcessos />
          {/* Troca a página aberta pela tela de bloqueio/expulsão (decidida pelo ADM DEUS), sem recarregar */}
          <GuardaAparelho />
          {/* Visitante logado: aviso de contato + botão flutuante de chat */}
          <ExtrasVisitante />
          {/* Avisos rápidos (toast) e balões dos botões só com ícone — um só para o site todo */}
          <Avisos />
          <DicasFlutuantes />
          {/* Medição de visitas e velocidade real da Vercel (só conta em produção) */}
          <RegistrarSW />
          <InstalarApp />
          <Analytics />
          <SpeedInsights />
        </AuthProvider>
        </ProvedorConsulta>
      </body>
    </html>
  );
}
