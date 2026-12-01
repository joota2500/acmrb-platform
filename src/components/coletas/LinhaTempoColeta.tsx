"use client";

/**
 * LinhaTempoColeta — acompanhamento do pedido
 * ------------------------------------------------------------
 * O visitante vê 4 etapas: Solicitada → Confirmada → A caminho →
 * Concluída. "Agendada" (data marcada no painel) entra na etapa
 * Confirmada, com a data ao lado. Cancelada aparece no lugar das
 * etapas que ainda não aconteceram. Visual: só Tailwind.
 */

import { Check, X } from "lucide-react";
import { cn } from "@/utils/cn";
import {
  dataBR,
  dataHoraBR,
  etapaRastreioFeita,
  type Solicitacao,
} from "@/services/coletas";

export default function LinhaTempoColeta({ s }: { s: Solicitacao }) {
  const etapas = [
    { chave: "enviado" as const, rotulo: "Solicitada", quando: s.created_at },
    {
      chave: "recebido" as const,
      rotulo: "Confirmada",
      quando: s.recebido_em ?? s.agendado_em,
      extra: s.data_agendada
        ? `Coleta em ${dataBR(s.data_agendada)}${s.janela_agendada ? ` · ${s.janela_agendada}` : ""}`
        : null,
    },
    { chave: "a_caminho" as const, rotulo: "A caminho", quando: s.a_caminho_em },
    { chave: "concluido" as const, rotulo: "Concluída", quando: s.concluido_em },
  ];
  const cancelado = s.status === "cancelado";

  return (
    <ol className="m-0 flex list-none gap-2 p-0 max-[560px]:flex-col max-[560px]:gap-3" aria-label="Andamento do pedido">
      {etapas.map((e) => {
        const feito = etapaRastreioFeita(s.status, e.chave);
        const pulada = cancelado && !feito;
        if (pulada) return null;
        return (
          <li key={e.chave} className={ETAPA(feito)}>
            <span className={PONTO(feito ? "feita" : "pendente")} aria-hidden="true">{feito ? <Check size={13} /> : null}</span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <strong className={cn("text-[0.82rem] font-extrabold", feito ? "text-zinc-900" : "text-zinc-400")}>{e.rotulo}</strong>
              <span className="text-[0.72rem] text-zinc-500">{feito && e.quando ? dataHoraBR(e.quando) : feito ? "" : "aguardando"}</span>
              {"extra" in e && e.extra && feito && <span className="text-[0.72rem] font-bold text-brand">{e.extra}</span>}
            </div>
          </li>
        );
      })}
      {cancelado && (
        <li className={ETAPA(false)}>
          <span className={PONTO("cancelada")} aria-hidden="true"><X size={13} /></span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <strong className="text-[0.82rem] font-extrabold text-zinc-900">Cancelada</strong>
            <span className="text-[0.72rem] text-zinc-500">{dataHoraBR(s.cancelado_em)}</span>
          </div>
        </li>
      )}
    </ol>
  );
}

// Cada etapa tem um trilho (linha) ligando ao próximo ponto; no celular a lista fica vertical
const ETAPA = (feita: boolean) =>
  cn(
    "relative flex min-w-0 flex-1 flex-col items-center gap-1.5 text-center",
    "max-[560px]:flex-row max-[560px]:items-start max-[560px]:gap-2.5 max-[560px]:text-left",
    "not-last:after:absolute not-last:after:top-[0.8rem] not-last:after:right-[calc(-50%+0.95rem)] not-last:after:left-[calc(50%+0.95rem)] not-last:after:h-0.5",
    "max-[560px]:not-last:after:top-[1.7rem] max-[560px]:not-last:after:right-auto max-[560px]:not-last:after:-bottom-3 max-[560px]:not-last:after:left-3 max-[560px]:not-last:after:h-auto max-[560px]:not-last:after:w-0.5",
    feita ? "not-last:after:bg-brand" : "not-last:after:bg-zinc-200",
  );

const PONTO = (estado: "feita" | "pendente" | "cancelada") =>
  cn(
    "inline-flex size-[1.6rem] shrink-0 items-center justify-center rounded-full border-2 text-white",
    estado === "feita" && "border-brand bg-brand",
    estado === "cancelada" && "border-red-600 bg-red-600",
    estado === "pendente" && "border-zinc-300 bg-white",
  );
