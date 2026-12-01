/**
 * Tipos dos projetos e campanhas da associação
 * ------------------------------------------------------------
 * A tabela public.projetos é criada na migration
 * 20261130230000_projetos.sql. No site, o visitante só vê os
 * publicados; rascunho e oculto ficam só no painel.
 */

export const STATUS_PROJETO = ["rascunho", "publicado", "oculto"] as const;
export type StatusProjeto = (typeof STATUS_PROJETO)[number];

export const ROTULO_STATUS_PROJETO: Record<StatusProjeto, string> = {
  rascunho: "Rascunho",
  publicado: "Publicado",
  oculto: "Oculto",
};

export type Projeto = {
  id: string;
  slug: string;
  titulo: string;
  descricao: string;
  conteudo: string | null;
  imagem_url: string | null;
  status: StatusProjeto;
  meta: string | null;
  data_inicio: string | null;
  data_fim: string | null;
  created_at: string;
  updated_at: string;
};

/** Situação que o visitante vê no card (com base nas datas). */
export type SituacaoCampanha = "em_breve" | "em_andamento" | "encerrado";

export const ROTULO_SITUACAO: Record<SituacaoCampanha, string> = {
  em_breve: "Em breve",
  em_andamento: "Em andamento",
  encerrado: "Encerrado",
};

/** Data "AAAA-MM-DD" (sem fuso) para dd/mm/aaaa. */
export function dataProjetoBR(iso: string | null | undefined): string {
  if (!iso) return "";
  const dia = iso.slice(0, 10);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dia);
  if (!m) return "";
  return `${m[3]}/${m[2]}/${m[1]}`;
}

export function periodoProjeto(p: Pick<Projeto, "data_inicio" | "data_fim">): string {
  const ini = dataProjetoBR(p.data_inicio);
  const fim = dataProjetoBR(p.data_fim);
  if (ini && fim) return `${ini} a ${fim}`;
  if (ini) return `Desde ${ini}`;
  if (fim) return `Até ${fim}`;
  return "";
}

export function situacaoCampanha(p: Pick<Projeto, "data_inicio" | "data_fim">, hoje = new Date()): SituacaoCampanha {
  const y = hoje.getFullYear();
  const m = String(hoje.getMonth() + 1).padStart(2, "0");
  const d = String(hoje.getDate()).padStart(2, "0");
  const atual = `${y}-${m}-${d}`;
  if (p.data_inicio && p.data_inicio > atual) return "em_breve";
  if (p.data_fim && p.data_fim < atual) return "encerrado";
  return "em_andamento";
}
