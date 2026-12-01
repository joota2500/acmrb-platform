/**
 * /api-docs — documentação da API (só administrador logado)
 * ------------------------------------------------------------
 * Não aparece no menu público nem no Google (noindex). Se a pessoa
 * não tiver a sessão do painel (cookie httpOnly gravado depois do
 * login conferido no servidor), a página responde 404 — assim ninguém
 * de fora descobre que a documentação existe. O documento em si é
 * montado aqui no servidor e não fica num JSON público.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { COOKIE_PAINEL_SESSAO } from "@/constants/rotasAcesso";
import { cookieSessaoPainelValido } from "@/lib/cookieSessaoPainel";
import { documentoOpenApi } from "@/lib/openapi";
import { siteUrl } from "@/lib/siteUrl";
import DocumentacaoApi from "@/components/docs/DocumentacaoApi";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Documentação da API",
  robots: { index: false, follow: false },
};

export default async function PaginaApiDocs() {
  const jar = await cookies();
  if (!(await cookieSessaoPainelValido(jar.get(COOKIE_PAINEL_SESSAO)?.value))) notFound();

  const doc = documentoOpenApi(siteUrl());

  return (
    <main className="min-h-screen bg-surface-alt">
      <div className="border-b border-black/5 bg-white">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3 md:px-6">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-2xl border border-black/5 bg-white px-3 py-2 text-sm font-semibold text-ink no-underline shadow-sm hover:shadow-md"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Voltar ao painel
          </Link>
          <p className="m-0 text-sm text-ink-muted">Visível só para administrador com sessão ativa.</p>
        </div>
      </div>
      <DocumentacaoApi doc={doc} />
    </main>
  );
}
