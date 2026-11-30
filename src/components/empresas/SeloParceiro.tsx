"use client";

/**
 * SeloParceiro — conteúdo de /selo-parceiro (em desenvolvimento)
 * ------------------------------------------------------------
 * Explica o Selo e o Certificado de Parceiro, mostra uma prévia
 * claramente marcada como "exemplo" e leva ao WhatsApp e ao e-mail
 * da associação. Ainda não emite certificado de verdade.
 */

import { motion } from "framer-motion";
import { Award, BadgeCheck, FileBadge, Mail, MessageCircle, ShieldCheck } from "lucide-react";

import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import TituloSecao from "@/components/home/TituloSecao";
import { CONTATO, linkEmail, linkWhatsApp } from "@/constants/contato";
import { useAparecer } from "@/hooks/useAparecer";

const SECAO = "py-14 sm:py-20 lg:py-24";

const MSG_WHATS =
  "Olá! Gostaria de saber mais sobre o Selo e o Certificado de Parceiro da ACMRB.";
const ASSUNTO_EMAIL = "Selo e Certificado de Parceiro da ACMRB";

const CARTOES = [
  {
    icone: Award,
    titulo: "Selo de parceiro",
    texto: "Um selo digital para a empresa usar no site e nas redes, mostrando que apoia a associação e a reciclagem em Baturité.",
  },
  {
    icone: FileBadge,
    titulo: "Certificado",
    texto: "Um certificado emitido pela ACMRB, com vínculo à autarquia AMAB, reconhecendo a parceria de forma oficial.",
  },
];

function Botoes({ claro = false }: { claro?: boolean }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <Button href={linkWhatsApp(MSG_WHATS)} target="_blank" variante="destaque" tamanho="grande" className="w-full shadow-pop sm:w-auto">
        <MessageCircle size={20} aria-hidden="true" /> WhatsApp {CONTATO.whatsappExibicao}
      </Button>
      <Button href={linkEmail(ASSUNTO_EMAIL)} variante={claro ? "contornoClaro" : "secundario"} tamanho="grande" className="w-full sm:w-auto">
        <Mail size={20} aria-hidden="true" /> {CONTATO.email}
      </Button>
    </div>
  );
}

/** Prévia visual do selo — só um exemplo, não é o selo oficial */
function SeloExemplo({ claro = false }: { claro?: boolean }) {
  return (
    <figure className="mx-auto flex max-w-sm flex-col items-center gap-3">
      <div className="relative">
        <span className="absolute -top-2 right-0 z-10 rounded-full bg-amber-300 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wide text-brand-dark shadow-sm ring-2 ring-white">
          exemplo
        </span>
        <div
          className="relative grid size-56 place-items-center rounded-full bg-linear-to-br from-emerald-800 via-brand to-emerald-600 p-2 shadow-[0_20px_40px_rgb(20_80_50/0.35)] ring-4 ring-amber-300/90 sm:size-64"
          aria-hidden="true"
        >
          <div className="grid size-full place-items-center rounded-full border-2 border-dashed border-amber-200/80 p-2">
            <div className="flex size-full flex-col items-center justify-center rounded-full bg-white px-4 text-center shadow-inner">
              <span className="grid size-12 place-items-center rounded-full bg-brand-mint text-leaf sm:size-14">
                <Award size={28} />
              </span>
              <strong className="mt-2 text-lg font-black tracking-tight text-brand-dark sm:text-xl">ACMRB</strong>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-amber-700">Reciclaê</span>
              <span className="mt-1 h-px w-16 bg-brand-line" />
              <span className="mt-1 text-[0.7rem] font-extrabold uppercase leading-tight tracking-wide text-emerald-800">
                Empresa parceira
              </span>
            </div>
          </div>
        </div>
      </div>
      <figcaption className={`text-center text-xs font-semibold ${claro ? "text-emerald-50" : "text-ink-muted"}`}>
        Prévia do selo — este é só um exemplo, ainda não é o selo oficial.
      </figcaption>
    </figure>
  );
}

export default function SeloParceiro() {
  const aparecer = useAparecer();

  return (
    <main id="conteudo" className="overflow-x-clip">
      {/* ===== 1. Topo ===== */}
      <section className="relative overflow-hidden bg-linear-to-br from-brand-dark via-brand to-emerald-700 pt-28 pb-16 text-white sm:pt-32 sm:pb-24">
        <div className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-emerald-300/20 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 size-80 rounded-full bg-amber-300/10 blur-3xl" aria-hidden="true" />

        <Container className="relative grid items-center gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14">
          <motion.div {...aparecer()} className="flex flex-col gap-6">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-amber-300 px-3 py-1.5 text-xs font-black uppercase tracking-wider text-brand-dark">
              <BadgeCheck size={14} aria-hidden="true" /> Em desenvolvimento
            </span>
            <h1 className="text-[2rem] font-black leading-[1.1] tracking-tight text-balance sm:text-5xl lg:text-[3.2rem]">
              Selo e Certificado de <span className="text-amber-300">Parceiro ACMRB</span>
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-emerald-50 sm:text-lg">
              Estamos preparando o Selo e o Certificado de Parceiro da ACMRB (Reciclaê). Eles serão emitidos pela associação e terão vínculo com a autarquia AMAB, para reconhecer empresas e instituições que apoiam a reciclagem e as catadoras e catadores de Baturité.
            </p>
            <Botoes claro />
          </motion.div>

          <motion.div {...aparecer(0.15)} className="flex justify-center lg:justify-end">
            <SeloExemplo claro />
          </motion.div>
        </Container>
      </section>

      {/* ===== 2. O que vai ser ===== */}
      <section className={`${SECAO} bg-surface-alt`} aria-labelledby="sp-oque">
        <Container>
          <motion.div {...aparecer()}>
            <TituloSecao id="sp-oque" etiqueta="O que estamos preparando" titulo="Um reconhecimento para quem caminha com a gente" />
          </motion.div>
          <div className="mx-auto mb-8 max-w-3xl rounded-card border-l-4 border-leaf bg-white p-5 shadow-card sm:p-7">
            <p className="m-0 text-base leading-relaxed text-zinc-800 sm:text-lg">
              O <strong className="font-extrabold text-brand">selo e o certificado</strong> ainda não estão prontos para emissão. Esta página é uma <strong className="font-extrabold text-brand">prévia</strong> do que virá: um jeito de valorizar a parceria e deixar registrado o apoio à associação. Quando o modelo oficial for definido, as empresas interessadas poderão solicitar por aqui e pelos <strong className="font-extrabold text-brand">canais de contato</strong>.
            </p>
          </div>
          <ul className="grid grid-cols-2 gap-2 sm:gap-5">
            {CARTOES.map((c, i) => (
              <motion.li key={c.titulo} {...aparecer(i * 0.1)}>
                <div className="flex h-full flex-col gap-2 rounded-xl border border-black/5 bg-white p-3 shadow-card sm:gap-4 sm:rounded-card sm:p-7">
                  <span className="grid size-10 place-items-center rounded-full bg-brand-mint text-brand sm:size-14">
                    <c.icone className="size-5 sm:size-7" aria-hidden="true" />
                  </span>
                  <h3 className="text-sm font-black leading-tight text-ink sm:text-xl">{c.titulo}</h3>
                  <p className="text-xs leading-snug text-zinc-800 sm:text-base sm:leading-relaxed">{c.texto}</p>
                </div>
              </motion.li>
            ))}
          </ul>
        </Container>
      </section>

      {/* ===== 3. Contato ===== */}
      <section className="pb-16 sm:pb-24" aria-labelledby="sp-contato">
        <Container>
          <motion.div {...aparecer()} className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-brand-dark via-brand to-emerald-700 p-7 text-white shadow-pop sm:p-12">
            <div className="pointer-events-none absolute -top-16 -right-16 size-64 rounded-full bg-emerald-300/20 blur-2xl" aria-hidden="true" />
            <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
              <div className="min-w-0">
                <span className="grid size-14 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/20">
                  <ShieldCheck size={28} aria-hidden="true" />
                </span>
                <h2 id="sp-contato" className="mt-4 text-3xl font-black tracking-tight text-balance sm:text-4xl">
                  Entre em contato para saber mais
                </h2>
                <p className="mt-3 max-w-xl text-emerald-50">
                  Se a sua empresa quer acompanhar o lançamento ou já registrar interesse no selo e no certificado, fale com a ACMRB pelo WhatsApp ou pelo e-mail. A equipe responde e explica os próximos passos.
                </p>
                <ul className="mt-5 flex flex-col gap-2 text-sm font-semibold text-emerald-50 sm:flex-row sm:gap-6">
                  <li className="inline-flex items-center gap-2">
                    <MessageCircle size={16} aria-hidden="true" /> {CONTATO.whatsappExibicao}
                  </li>
                  <li className="inline-flex min-w-0 items-center gap-2">
                    <Mail size={16} className="shrink-0" aria-hidden="true" />{" "}
                    <span className="break-all">{CONTATO.email}</span>
                  </li>
                </ul>
              </div>
              <Botoes claro />
            </div>
          </motion.div>
        </Container>
      </section>
    </main>
  );
}
