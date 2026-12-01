"use client";

/**
 * Projetos no painel — listar, salvar, checar slug e enviar imagem
 * ------------------------------------------------------------
 * Só admin ativo chega aqui (permissoes.ts + RLS is_active_admin()).
 * O envio de imagem segue o mesmo padrão das notícias: JPG, PNG,
 * WEBP ou GIF, até 5 MB, no bucket "projetos".
 */

import { supabase } from "@/lib/supabase";
import { gerarSlug } from "@/utils/validacao";
import type { DadosProjeto } from "@/lib/validacoes";
import type { Projeto } from "@/types/projetos";

const TIPOS_IMAGEM = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const TAMANHO_MAX_MB = 5;

const COLUNAS =
  "id, slug, titulo, descricao, conteudo, imagem_url, status, meta, data_inicio, data_fim, created_at, updated_at";

/** Valida tipo/tamanho; devolve a mensagem de erro ou null. */
export function validarImagem(arquivo: File): string | null {
  if (!TIPOS_IMAGEM.includes(arquivo.type)) return "Formato não aceito. Use JPG, PNG, WEBP ou GIF.";
  if (arquivo.size > TAMANHO_MAX_MB * 1024 * 1024) {
    return `A imagem passa de ${TAMANHO_MAX_MB} MB. Reduza o tamanho e tente de novo.`;
  }
  return null;
}

/** Envia para o bucket "projetos" e devolve a URL pública. */
export async function enviarImagem(arquivo: File) {
  const ext = (arquivo.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const base = gerarSlug(arquivo.name.replace(/\.[^.]+$/, "")) || "imagem";
  const caminho = `capas/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${base}.${ext}`;
  const { error } = await supabase.storage
    .from("projetos")
    .upload(caminho, arquivo, { cacheControl: "31536000", upsert: false, contentType: arquivo.type });
  if (error) throw new Error(error.message || "Falha ao enviar a imagem.");
  return supabase.storage.from("projetos").getPublicUrl(caminho).data.publicUrl;
}

export async function listarProjetosAdmin(): Promise<Projeto[]> {
  const { data, error } = await supabase
    .from("projetos")
    .select(COLUNAS)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message || "Não foi possível carregar os projetos.");
  return (data ?? []) as Projeto[];
}

/** true se outro registro já usa esse slug */
export async function slugEmUso(slug: string, ignorarId?: string | null) {
  let q = supabase.from("projetos").select("id").eq("slug", slug).limit(1);
  if (ignorarId) q = q.neq("id", ignorarId);
  const { data } = await q;
  return (data?.length ?? 0) > 0;
}

/** Gera um slug livre a partir do título (ou do slug digitado). */
export async function slugUnico(tituloOuSlug: string, ignorarId?: string | null) {
  const base = gerarSlug(tituloOuSlug) || "projeto";
  let candidato = base;
  let n = 2;
  while (await slugEmUso(candidato, ignorarId)) {
    candidato = `${base}-${n}`;
    n += 1;
    if (n > 50) {
      candidato = `${base}-${Date.now().toString(36).slice(-5)}`;
      break;
    }
  }
  return candidato;
}

export async function salvarProjeto(dados: DadosProjeto, id?: string | null) {
  const slug = await slugUnico(dados.slug?.trim() || dados.titulo, id);
  const payload = {
    titulo: dados.titulo.trim(),
    slug,
    descricao: dados.descricao.trim(),
    conteudo: dados.conteudo?.trim() || null,
    imagem_url: dados.imagem_url?.trim() || null,
    status: dados.status,
    meta: dados.meta?.trim() || null,
    data_inicio: dados.data_inicio?.trim() || null,
    data_fim: dados.data_fim?.trim() || null,
  };
  const gravar = () =>
    id
      ? supabase.from("projetos").update(payload).eq("id", id).select("id, slug").single()
      : supabase.from("projetos").insert(payload).select("id, slug").single();
  const { data, error } = await gravar();
  return { data, error };
}

export async function atualizarStatus(id: string, status: DadosProjeto["status"]) {
  const { error } = await supabase.from("projetos").update({ status }).eq("id", id);
  return error;
}

export async function excluirProjeto(id: string) {
  const { error } = await supabase.from("projetos").delete().eq("id", id);
  return error;
}
