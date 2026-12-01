/**
 * Tipos do catálogo de materiais (preparação)
 * ------------------------------------------------------------
 * Este arquivo só descreve o formato que o site vai usar depois.
 * O estoque e o catálogo já existem no app do celular
 * (projeto sdg-apoio-operacional). Quando os bancos forem
 * unificados, estes tipos servem de contrato. Não há tabela
 * de materiais neste projeto por enquanto.
 */

/** Unidade em que o material é medido no catálogo. */
export type UnidadeMaterial = "kg" | "un" | "l" | "m3";

export type Material = {
  id: string;
  nome: string;
  /** Categoria livre (ex.: "Plástico", "Papel", "Metal"). */
  categoria: string | null;
  unidade: UnidadeMaterial;
  descricao: string | null;
  /** Se false, o material não deve aparecer para o público. */
  ativo: boolean;
};

/** Resposta da rota /api/materiais enquanto o catálogo não está ligado. */
export type RespostaCatalogoMateriais = {
  materiais: Material[];
  status: "preparacao";
  mensagem: string;
};
