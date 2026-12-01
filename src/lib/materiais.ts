/**
 * Camada de acesso ao catálogo de materiais
 * ------------------------------------------------------------
 * Por enquanto esta função só devolve uma lista vazia. No futuro
 * ela será ligada ao banco do projeto sdg-apoio-operacional,
 * quando os bancos forem unificados. Não crie tabela de materiais
 * neste repositório até essa unificação.
 *
 * Nada na interface do site usa esta camada ainda.
 */

import type { Material, RespostaCatalogoMateriais } from "@/types/materiais";

export const MENSAGEM_PREPARACAO_MATERIAIS =
  "Catálogo em preparação. Será ligado ao banco do sdg-apoio-operacional quando os bancos forem unificados.";

/** Lista os materiais do catálogo. Hoje retorna vazio de propósito. */
export async function listarMateriais(): Promise<Material[]> {
  return [];
}

/** Resposta pronta para a rota /api/materiais (lista vazia + aviso). */
export async function respostaCatalogoMateriais(): Promise<RespostaCatalogoMateriais> {
  const materiais = await listarMateriais();
  return {
    materiais,
    status: "preparacao",
    mensagem: MENSAGEM_PREPARACAO_MATERIAIS,
  };
}
