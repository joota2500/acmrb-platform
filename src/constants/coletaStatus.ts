/**
 * Status e textos do rastreio da coleta
 * ------------------------------------------------------------
 * Os valores no banco continuam em inglês curto (enviado, recebido…).
 * Aqui ficam os rótulos e as mensagens em português, e a regra das
 * 4 etapas que o visitante acompanha na linha do tempo.
 */

export const STATUS_COLETA = ["enviado", "recebido", "agendado", "a_caminho", "concluido", "cancelado"] as const;
export type StatusColeta = (typeof STATUS_COLETA)[number];

/** Textos curtos que o visitante e o painel vêem (sempre em português). */
export const ROTULO_STATUS: Record<StatusColeta, string> = {
  enviado: "Solicitada",
  recebido: "Confirmada",
  agendado: "Agendada",
  a_caminho: "A caminho",
  concluido: "Concluída",
  cancelado: "Cancelada",
};

/** Mensagem de acompanhamento para quem pediu a coleta. */
export const MENSAGEM_STATUS: Record<StatusColeta, string> = {
  enviado: "Recebemos o seu pedido. Ele está aguardando a confirmação da equipe.",
  recebido: "A associação confirmou o seu pedido e já está organizando a coleta.",
  agendado: "A coleta foi agendada. Confira a data combinada abaixo.",
  a_caminho: "A equipe está a caminho do seu endereço.",
  concluido: "A coleta foi concluída. Obrigado por reciclar com a gente!",
  cancelado: "Este pedido foi cancelado.",
};

/** As 4 etapas que o visitante acompanha na linha do tempo. */
export const ETAPAS_RASTREIO = ["enviado", "recebido", "a_caminho", "concluido"] as const;
export type EtapaRastreio = (typeof ETAPAS_RASTREIO)[number];

/** A etapa já aconteceu neste pedido? (agendado conta como confirmada). */
export function etapaRastreioFeita(status: StatusColeta, etapa: EtapaRastreio): boolean {
  if (status === "cancelado") return etapa === "enviado";
  const ordem: Record<StatusColeta, number> = {
    enviado: 0,
    recebido: 1,
    agendado: 1,
    a_caminho: 2,
    concluido: 3,
    cancelado: -1,
  };
  const daEtapa: Record<EtapaRastreio, number> = {
    enviado: 0,
    recebido: 1,
    a_caminho: 2,
    concluido: 3,
  };
  return ordem[status] >= daEtapa[etapa];
}
