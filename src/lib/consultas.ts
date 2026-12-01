/**
 * Chaves das consultas (TanStack Query)
 * ------------------------------------------------------------
 * Um nome só para cada lista, para invalidar depois de criar,
 * editar ou excluir e para o cache ser reaproveitado.
 */

export const chaves = {
  noticias: ["noticias"] as const,
  projetos: ["projetos"] as const,
  apoiadores: ["apoiadores"] as const,
  coletasAdmin: ["coletas-admin"] as const,
  calendario: ["calendario"] as const,
  conversasAdmin: ["conversas-admin"] as const,
  visitantes: (filtro: { pagina: number; busca: string; situacao: string; cidade: string }) =>
    ["visitantes", filtro] as const,
  visitantesCidades: ["visitantes-cidades"] as const,
  visitantesPainel: ["visitantes-painel"] as const,
  minhasColetas: (userId: string) => ["minhas-coletas", userId] as const,
  associados: ["associados"] as const,
};

/** Texto de um erro de consulta (Supabase ou Error comum). */
export function erroDaConsulta(e: unknown): string {
  if (e && typeof e === "object" && "message" in e && (e as { message: unknown }).message) {
    return String((e as { message: unknown }).message);
  }
  return "Não foi possível carregar.";
}
