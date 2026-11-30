/**
 * /offline — página de apoio quando não há internet
 * ------------------------------------------------------------
 * O service worker entrega public/offline.html se a navegação falhar.
 * Esta rota existe para quem abre /offline com rede, no visual do site.
 * Não entra no sitemap e não é indexada.
 */

import type { Metadata } from "next";
import { Home, WifiOff } from "lucide-react";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Button from "@/components/ui/Button";
import TentarDeNovo from "./TentarDeNovo";
import { semIndexar } from "@/lib/seo";

export const metadata: Metadata = {
  ...semIndexar,
  title: "Sem conexão",
  description: "Esta página aparece quando o aplicativo da ACMRB é aberto sem internet.",
  alternates: { canonical: "/offline" },
};

export default function PaginaOffline() {
  return (
    <>
      <Header />
      <main className="relative overflow-hidden bg-surface-alt px-4 pb-16 pt-32 sm:pb-24 sm:pt-36" lang="pt-BR">
        <span className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" aria-hidden="true" />
        <span className="pointer-events-none absolute -right-20 bottom-10 h-64 w-64 rounded-full bg-brand-mint blur-3xl" aria-hidden="true" />

        <div className="relative mx-auto flex max-w-lg flex-col items-center text-center">
          <span className="grid size-16 place-items-center rounded-2xl bg-brand text-white shadow-card">
            <WifiOff size={28} aria-hidden="true" />
          </span>
          <span className="mt-5 rounded-full bg-brand-mint px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand">
            Sem conexão
          </span>
          <h1 className="mt-4 text-headline font-black text-ink">Você está sem internet</h1>
          <p className="mt-3 max-w-md leading-relaxed text-zinc-800">
            Não foi possível abrir esta página. Conecte-se à internet e tente de novo. O conteúdo do site precisa de
            rede; esta tela só avisa que o aparelho está offline.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button href="/" tamanho="grande">
              <Home size={18} aria-hidden="true" /> Ir ao início
            </Button>
            <TentarDeNovo />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
