/**
 * Projetos publicados — leitura pública (respeita a RLS)
 * ------------------------------------------------------------
 * Usado nas páginas /projetos e /projetos/[slug], no servidor,
 * com a chave anon. Só voltam linhas com status "publicado".
 */

import { clientePublico } from "@/lib/supabasePublico";
import type { Projeto, StatusProjeto } from "@/types/projetos";

const COLUNAS =
  "id, slug, titulo, descricao, conteudo, imagem_url, status, meta, data_inicio, data_fim, created_at, updated_at";

function normalizar(row: Record<string, unknown>): Projeto {
  return {
    id: String(row.id),
    slug: String(row.slug ?? ""),
    titulo: String(row.titulo ?? ""),
    descricao: String(row.descricao ?? ""),
    conteudo: (row.conteudo as string | null) ?? null,
    imagem_url: (row.imagem_url as string | null) ?? null,
    status: (row.status as StatusProjeto) || "rascunho",
    meta: (row.meta as string | null) ?? null,
    data_inicio: (row.data_inicio as string | null) ?? null,
    data_fim: (row.data_fim as string | null) ?? null,
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

/** Lista os projetos publicados, os mais recentes primeiro. */
export async function listarProjetosPublicos(): Promise<Projeto[]> {
  const sb = clientePublico();
  if (!sb) return [];
  const { data, error } = await sb
    .from("projetos")
    .select(COLUNAS)
    .eq("status", "publicado")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("listarProjetosPublicos:", error.message);
    return [];
  }
  return (data ?? []).map((r) => normalizar(r as Record<string, unknown>));
}

/** Um projeto publicado pelo slug (ou null se não existir / não for público). */
export async function buscarProjetoPublico(slug: string): Promise<Projeto | null> {
  const sb = clientePublico();
  if (!sb) return null;
  const { data, error } = await sb
    .from("projetos")
    .select(COLUNAS)
    .eq("slug", slug)
    .eq("status", "publicado")
    .maybeSingle();
  if (error) {
    console.error("buscarProjetoPublico:", error.message);
    return null;
  }
  return data ? normalizar(data as Record<string, unknown>) : null;
}
