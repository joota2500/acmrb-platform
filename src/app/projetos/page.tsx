/**
 * /projetos — lista pública de projetos e campanhas
 * ------------------------------------------------------------
 * Server component: busca só os publicados (RLS). O layout já
 * define o SEO. A página deixou de ser "em breve".
 */

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ProjetoCard from "@/components/projetos/ProjetoCard";
import { listarProjetosPublicos } from "@/services/projetos";

export const revalidate = 60;

export default async function ProjetosPage() {
  const projetos = await listarProjetosPublicos();

  return (
    <>
      <Header />
      <main className="min-h-screen bg-surface-alt">
        <section className="relative pt-24 pb-16 md:pt-28 md:pb-20">
          <div className="absolute inset-0 bg-linear-to-b from-brand-mint to-transparent opacity-70" aria-hidden="true" />
          <div className="relative mx-auto max-w-7xl px-4 md:px-5">
            <nav aria-label="Você está em" className="mb-5">
              <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-soft">
                <li><Link href="/" className="hover:text-ink hover:underline">Início</Link></li>
                <li aria-hidden="true"><ChevronRight size={14} /></li>
                <li><Link href="/transparencia" className="hover:text-ink hover:underline">Transparência</Link></li>
                <li aria-hidden="true"><ChevronRight size={14} /></li>
                <li aria-current="page" className="font-semibold text-ink">Projetos</li>
              </ol>
            </nav>
            <p className="text-sm font-bold tracking-wide text-brand uppercase">Campanhas e ações</p>
            <h1 className="mt-3 max-w-3xl text-3xl font-black leading-tight text-ink md:text-5xl">
              Projetos e campanhas de educação ambiental
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-ink-soft md:text-lg">
              Iniciativas da ACMRB (Reciclaê) em Baturité: educação ambiental, campanhas de reciclagem e ações com a comunidade.
            </p>

            {projetos.length === 0 ? (
              <div className="mt-10 rounded-[2rem] border border-black/5 bg-white p-8 text-center shadow-sm md:p-12">
                <p className="text-lg font-bold text-ink">Nenhum projeto publicado no momento.</p>
                <p className="mt-2 text-sm leading-6 text-ink-soft">
                  Em breve a associação vai divulgar aqui as campanhas e os projetos em andamento.
                </p>
              </div>
            ) : (
              <ul className="mt-10 grid list-none grid-cols-1 gap-5 p-0 sm:grid-cols-2 xl:grid-cols-3">
                {projetos.map((p) => (
                  <li key={p.id}>
                    <ProjetoCard projeto={p} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
