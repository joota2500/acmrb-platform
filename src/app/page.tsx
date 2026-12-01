/**
 * ============================================================
 * PÁGINA INICIAL (rota "/")
 * ============================================================
 * Esta é a página principal do site público da ACMRB.
 * Ela não tem lógica própria: apenas monta, em ordem, as seções
 * que ficam em `src/components/home/`, entre o Header e o Footer.
 *
 * Para mudar a ordem das seções no site, basta mudar a ordem
 * dos componentes no JSX abaixo.
 *
 * Seções que buscam dados no Supabase (ESGMetrics e NewsSection)
 * ficam dentro de <Suspense>, que mostra um carregamento
 * (<Loading />) enquanto os dados chegam.
 * ============================================================
 */

// ---------- Layout (cabeçalho e rodapé do site) ----------
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

// ---------- Seções da página inicial ----------
import HeroSection from "@/components/home/HeroSection"; // Banner principal + faixa de números de impacto
import TransparencySummarySection from "@/components/home/TransparencySummarySection"; // Indicadores de transparência (seção verde escura)
import AboutSection from "@/components/home/AboutSection"; // Quem somos (âncora #quem-somos)
import OperationsSection from "@/components/home/OperationsSection"; // Como a associação opera
import ColetaCalendarioSection from "@/components/home/ColetaCalendarioSection"; // Calendário por bairro + "Agende sua coleta"
import ReverseLogisticsSection from "@/components/home/ReverseLogisticsSection"; // Logística reversa
import NewsSection from "@/components/home/NewsSection"; // Últimas notícias (dados do Supabase)
import DenunciasSection from "@/components/home/DenunciasSection"; // Denúncia ambiental (direciona à AMAB)
import ApoiadoresMapaSection from "@/components/home/ApoiadoresMapaSection"; // Parceiros e apoiadores (mapa)
import ContactSection from "@/components/home/ContactSection"; // Formulário de contato
import FaqSection from "@/components/home/FaqSection"; // Perguntas frequentes (antes da institucional)
import InstitutionalSection from "@/components/home/InstitutionalSection"; // Informações institucionais (Plataforma Institucional)

// ---------- Utilitários ----------
import { Suspense } from "react";
import Loading from "@/components/ui/LoadingState"; // Indicador de carregamento

// ---------- SEO ----------
import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import { DESCRICAO_PADRAO, TITULO_PADRAO, jsonLdOrganizacao, jsonLdSite } from "@/lib/seo";
import { jsonLdFaq } from "@/data/faq";

// Título completo (sem o sufixo do template) e endereço canônico da home
export const metadata: Metadata = {
  title: { absolute: TITULO_PADRAO },
  description: DESCRICAO_PADRAO,
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    // <main> envolve toda a página. "overflow-hidden" evita rolagem
    // horizontal causada por animações que saem da tela.
    <main className="overflow-hidden bg-white min-h-screen">
      {/* Dados estruturados: organização/negócio local + site (para o Google) */}
      <JsonLd dados={[jsonLdOrganizacao(), jsonLdSite(), jsonLdFaq()]} />
      {/* Cabeçalho fixo com logo, menu e menu mobile */}
      <Header />

      {/* Banner de abertura (primeira coisa que o visitante vê) */}
      <HeroSection />

      {/* ===== Conteúdo principal, na ordem em que aparece no site ===== */}
      <div>
        {/* 1. Apresentação da associação */}
        <AboutSection />

        {/* 2. Como funciona o trabalho dos catadores */}
        <OperationsSection />
        {/* 2b. Coleta seletiva: calendário por bairro + agendamento */}
        <ColetaCalendarioSection />

        {/* 3 e 4. Resumo de transparência com indicadores do banco */}
        <TransparencySummarySection />

        {/* 6. Logística reversa */}
        <ReverseLogisticsSection />

        {/* 6b. FAQ: logo antes da Plataforma Institucional (o João chamou de área constitucional) */}
        <FaqSection />

        {/* 7. Informações institucionais (Plataforma Institucional) */}
        <InstitutionalSection />

        {/* 8. Notícias recentes (carrega dados do banco) */}
        <Suspense fallback={<Loading />}>
          <NewsSection />
        </Suspense>

        {/* 9. Canal de denúncias */}
        <DenunciasSection />

        {/* 10. Parceiros e apoiadores: mapa de Baturité + link para /parceiros */}
        <ApoiadoresMapaSection />

        {/* 11. Contato */}
        <ContactSection />
      </div>

      {/* Rodapé com links, contatos e informações legais */}
      <Footer />
    </main>
  );
}
