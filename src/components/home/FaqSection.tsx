"use client";

/**
 * FaqSection — perguntas frequentes da página inicial
 * ------------------------------------------------------------
 * Mostra 3 perguntas e o botão “Ver mais” revela as outras 12.
 * “Ver menos” recolhe de novo. Cada item é um <details> (abre no
 * teclado com Enter/Espaço). Os textos vêm de src/data/faq.ts.
 *
 * Fica no final da página inicial, imediatamente acima do rodapé.
 */

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import { useAparecer } from "@/hooks/useAparecer";
import { FAQ, FAQ_INICIO_VISIVEIS, type ItemFaq } from "@/data/faq";
import TituloSecao from "./TituloSecao";

function ItemPergunta({ item }: { item: ItemFaq }) {
  return (
    <details className="group rounded-card border border-black/5 bg-white shadow-card open:border-brand-line open:bg-brand-soft/50">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-card p-4 font-bold text-ink marker:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:p-5 [&::-webkit-details-marker]:hidden">
        <span>{item.pergunta}</span>
        <ChevronDown size={18} className="flex-none text-leaf transition group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="px-4 pb-5 sm:px-5">
        <p lang="pt-BR" className="m-0 leading-relaxed text-ink-soft">
          {item.resposta}
        </p>
        {item.links && item.links.length > 0 && (
          <p className="mt-3 mb-0 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
            {item.links.map((l) => (
              <Link key={l.href + l.rotulo} href={l.href} className="text-brand underline-offset-2 hover:underline">
                {l.rotulo}
              </Link>
            ))}
          </p>
        )}
      </div>
    </details>
  );
}

export default function FaqSection() {
  const aparecer = useAparecer();
  const [aberto, setAberto] = useState(false);
  const idMais = "faq-mais";
  const visiveis = FAQ.slice(0, FAQ_INICIO_VISIVEIS);
  const demais = FAQ.slice(FAQ_INICIO_VISIVEIS);

  const alternar = () => {
    const vaiFechar = aberto;
    setAberto(!aberto);
    // Ao recolher, volta o olhar para o título da seção (útil no celular)
    if (vaiFechar) {
      const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById("faq")?.scrollIntoView({ behavior: reduzir ? "auto" : "smooth", block: "start" });
    }
  };

  return (
    <section id="faq" className="scroll-mt-24 bg-brand-soft py-16 pb-14 sm:py-20 sm:pb-16 lg:py-24 lg:pb-20" aria-labelledby="faq-titulo" lang="pt-BR">
      <Container>
        <motion.div {...aparecer()}>
          <TituloSecao
            id="faq-titulo"
            etiqueta="Dúvidas frequentes"
            icone={HelpCircle}
            alinhamento="esquerda"
            className="mb-8 sm:mb-10"
            titulo={<>Perguntas frequentes sobre a <span>ACMRB</span></>}
            descricao="Respostas curtas sobre a associação, a coleta, a transparência e o contato. Se a sua dúvida não estiver aqui, fale com a gente."
          />
        </motion.div>

        <div className="grid gap-3">
          {visiveis.map((item) => (
            <ItemPergunta key={item.id} item={item} />
          ))}
        </div>

        <div id={idMais} hidden={!aberto} className="mt-3 grid gap-3">
          {demais.map((item) => (
            <ItemPergunta key={item.id} item={item} />
          ))}
        </div>

        <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
          <Button
            type="button"
            variante="primario"
            tamanho="grande"
            aria-expanded={aberto}
            aria-controls={idMais}
            onClick={alternar}
          >
            {aberto ? "Ver menos" : "Ver mais"}
            <ChevronDown
              size={18}
              className={`transition-transform ${aberto ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </Button>
          <p className="m-0 text-sm text-ink-muted">
            {aberto ? "Mostrando as 15 perguntas." : "Mostrando 3 de 15 perguntas."}
          </p>
        </div>
      </Container>
    </section>
  );
}
