/**
 * /projetos/[slug] — página de um projeto publicado
 * ------------------------------------------------------------
 * Server component: SEO com generateMetadata e conteúdo público
 * (a RLS impede ver rascunho ou oculto).
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CalendarDays, ChevronRight, Target } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import JsonLd from "@/components/seo/JsonLd";
import { IMAGEM_PADRAO, jsonLdMigalhas } from "@/lib/seo";
import { siteUrl } from "@/lib/siteUrl";
import { buscarProjetoPublico } from "@/services/projetos";
import {
  ROTULO_SITUACAO,
  periodoProjeto,
  situacaoCampanha,
} from "@/types/projetos";
import { cn } from "@/utils/cn";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

const COR_SITUACAO = {
  em_breve: "bg-warning-soft text-warning",
  em_andamento: "bg-brand-mint text-leaf",
  encerrado: "bg-surface-alt text-ink-soft",
} as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await buscarProjetoPublico(decodeURIComponent(slug));
  if (!p) return { title: "Projeto não encontrado" };
  const base = siteUrl();
  const endereco = `${base}/projetos/${p.slug}`;
  const capa = p.imagem_url ? new URL(p.imagem_url, base).toString() : `${base}${IMAGEM_PADRAO.url}`;
  return {
    metadataBase: new URL(base),
    title: p.titulo,
    description: p.descricao.slice(0, 200),
    alternates: { canonical: endereco },
    openGraph: {
      type: "article",
      locale: "pt_BR",
      url: endereco,
      title: p.titulo,
      description: p.descricao.slice(0, 200),
      images: [{ url: capa }],
    },
  };
}

export default async function ProjetoDetalhePage({ params }: Props) {
  const { slug } = await params;
  const projeto = await buscarProjetoPublico(decodeURIComponent(slug));
  if (!projeto) notFound();

  const situacao = situacaoCampanha(projeto);
  const periodo = periodoProjeto(projeto);

  return (
    <>
      <Header />
      <JsonLd
        dados={jsonLdMigalhas([
          { nome: "Transparência", caminho: "/transparencia" },
          { nome: "Projetos", caminho: "/projetos" },
          { nome: projeto.titulo, caminho: `/projetos/${projeto.slug}` },
        ])}
      />
      <main className="min-h-screen bg-surface-alt">
        <article className="mx-auto max-w-4xl px-4 pt-24 pb-16 md:px-5 md:pt-28 md:pb-20">
          <nav aria-label="Você está em">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-soft">
              <li><Link href="/" className="hover:text-ink hover:underline">Início</Link></li>
              <li aria-hidden="true"><ChevronRight size={14} /></li>
              <li><Link href="/transparencia" className="hover:text-ink hover:underline">Transparência</Link></li>
              <li aria-hidden="true"><ChevronRight size={14} /></li>
              <li><Link href="/projetos" className="hover:text-ink hover:underline">Projetos</Link></li>
              <li aria-hidden="true"><ChevronRight size={14} /></li>
              <li aria-current="page" className="max-w-[14rem] truncate font-semibold text-ink sm:max-w-md">{projeto.titulo}</li>
            </ol>
          </nav>
          <Link
            href="/projetos"
            className="mt-5 inline-flex items-center gap-2 rounded-2xl border border-black/5 bg-white px-4 py-2.5 text-sm font-semibold text-ink no-underline shadow-sm transition hover:shadow-md"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Todos os projetos
          </Link>

          <header className="mt-8">
            <span className={cn("inline-flex rounded-full px-2.5 py-1 text-[0.72rem] font-extrabold", COR_SITUACAO[situacao])}>
              {ROTULO_SITUACAO[situacao]}
            </span>
            <h1 className="mt-3 text-3xl font-black leading-tight text-ink md:text-5xl">{projeto.titulo}</h1>
            <p className="mt-4 text-base leading-7 text-ink-soft md:text-lg">{projeto.descricao}</p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-soft">
              {periodo && (
                <p className="inline-flex items-center gap-1.5">
                  <CalendarDays size={16} aria-hidden="true" /> {periodo}
                </p>
              )}
              {projeto.meta && (
                <p className="inline-flex items-center gap-1.5 font-semibold text-brand">
                  <Target size={16} aria-hidden="true" /> {projeto.meta}
                </p>
              )}
            </div>
          </header>

          {projeto.imagem_url && (
            <div className="mt-8 overflow-hidden rounded-[1.6rem] border border-black/5 bg-white">
              {/* a imagem vem do Storage público (bucket projetos) */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={projeto.imagem_url} alt={projeto.titulo} className="max-h-[28rem] w-full object-cover" />
            </div>
          )}

          {projeto.conteudo && (
            <div className="mt-8 whitespace-pre-wrap rounded-[1.6rem] border border-black/5 bg-white p-6 text-base leading-7 text-ink md:p-8">
              {projeto.conteudo}
            </div>
          )}
        </article>
      </main>
      <Footer />
    </>
  );
}
