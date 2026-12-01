"use client";

/**
 * ProjetosSection — cadastro de projetos e campanhas no painel
 * ------------------------------------------------------------
 * Mesmo visual da seção Notícias: cartões de números, busca,
 * lista com miniatura e ações (editar, ocultar, ver, excluir).
 * O formulário abre na gaveta (PainelLateral), com react-hook-form
 * + zod e envio de imagem no padrão das notícias.
 * Excluir pede confirmação (SweetAlert2). RLS: is_active_admin().
 */

import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  EyeOff, ExternalLink, FolderKanban, ImagePlus, Loader2, Lock, Pencil, Plus, RefreshCw, Search, Send, Trash2,
} from "lucide-react";

import { usePapelAdmin } from "@/components/admin/layout/PapelAdmin";
import { podeEditar } from "@/constants/permissoes";
import { useToast } from "@/components/ui/Toast";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Button from "@/components/ui/Button";
import PainelLateral from "@/components/admin/apoiadores/PainelLateral";
import { chaves, erroDaConsulta } from "@/lib/consultas";
import { esquemaProjeto, type DadosProjeto } from "@/lib/validacoes";
import {
  atualizarStatus,
  enviarImagem,
  excluirProjeto,
  listarProjetosAdmin,
  salvarProjeto,
  validarImagem,
} from "@/services/projetosAdmin";
import { gerarSlug } from "@/utils/validacao";
import { cn } from "@/utils/cn";
import {
  ROTULO_STATUS_PROJETO,
  dataProjetoBR,
  type Projeto,
  type StatusProjeto,
} from "@/types/projetos";

const CARTAO = "rounded-card border border-black/5 bg-white shadow-card";
const SELECT = "h-11 min-w-0 rounded-control border border-line bg-white px-3 text-[0.88rem] text-ink outline-none transition focus:border-brand focus:shadow-focus";
const BOTAO_ACAO =
  "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-white px-2.5 text-[0.78rem] font-bold text-zinc-700 no-underline transition hover:border-brand-line hover:bg-emerald-50 hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf-bright disabled:cursor-not-allowed disabled:opacity-50";
const TEXTO_ACAO = "max-sm:sr-only";
const VAZIO = "flex flex-col items-center gap-3 rounded-card border border-dashed border-brand-line bg-white/60 p-8 text-center text-ink-soft";
const CONTROLE =
  "w-full rounded-control border border-line bg-white px-3.5 py-2.5 text-base text-ink outline-none transition focus:border-brand focus:shadow-focus";
const ROTULO = "text-[0.8rem] font-bold text-zinc-700";

const COR_STATUS: Record<StatusProjeto, string> = {
  publicado: "bg-emerald-100 text-emerald-800",
  rascunho: "bg-zinc-100 text-zinc-700",
  oculto: "bg-amber-100 text-amber-800",
};

const VAZIO_FORM: DadosProjeto = {
  titulo: "",
  slug: "",
  descricao: "",
  conteudo: "",
  meta: "",
  status: "rascunho",
  data_inicio: "",
  data_fim: "",
  imagem_url: "",
};

export default function ProjetosSection() {
  const papel = usePapelAdmin();
  const permitido = podeEditar(papel, "projetos");
  const { mostrar } = useToast();
  const qc = useQueryClient();

  const [busca, setBusca] = useState("");
  const [fStatus, setFStatus] = useState<"" | StatusProjeto>("");
  const [editor, setEditor] = useState<{ id?: string; titulo: string } | null>(null);
  const [excluir, setExcluir] = useState<Projeto | null>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [enviandoFoto, setEnviandoFoto] = useState(false);

  const form = useForm<DadosProjeto>({
    resolver: zodResolver(esquemaProjeto),
    defaultValues: VAZIO_FORM,
  });
  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = form;
  const imagemUrl = watch("imagem_url");
  const tituloWatch = watch("titulo");

  const { data: projetos = [], isLoading: carregando, error: erroQuery, refetch, isFetching } = useQuery({
    queryKey: chaves.projetos,
    enabled: permitido,
    queryFn: listarProjetosAdmin,
  });

  const filtrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return projetos.filter((p) => {
      if (fStatus && p.status !== fStatus) return false;
      if (!q) return true;
      return [p.titulo, p.descricao, p.meta, p.slug].some((c) => (c ?? "").toLowerCase().includes(q));
    });
  }, [projetos, busca, fStatus]);

  const contas = useMemo(() => ({
    total: projetos.length,
    publicados: projetos.filter((p) => p.status === "publicado").length,
    rascunhos: projetos.filter((p) => p.status === "rascunho").length,
    ocultos: projetos.filter((p) => p.status === "oculto").length,
  }), [projetos]);

  function abrirNovo() {
    reset(VAZIO_FORM);
    setEditor({ titulo: "Novo projeto" });
  }

  function abrirEdicao(p: Projeto) {
    reset({
      titulo: p.titulo,
      slug: p.slug,
      descricao: p.descricao,
      conteudo: p.conteudo ?? "",
      meta: p.meta ?? "",
      status: p.status,
      data_inicio: p.data_inicio ?? "",
      data_fim: p.data_fim ?? "",
      imagem_url: p.imagem_url ?? "",
    });
    setEditor({ id: p.id, titulo: "Editar projeto" });
  }

  async function aoSalvar(dados: DadosProjeto) {
    const { error } = await salvarProjeto(dados, editor?.id);
    if (error) return mostrar("erro", `Não foi possível salvar: ${error.message}`);
    mostrar("sucesso", editor?.id ? "Projeto atualizado." : "Projeto cadastrado.");
    setEditor(null);
    void qc.invalidateQueries({ queryKey: chaves.projetos });
  }

  async function aoEscolherFoto(arquivo: File | undefined) {
    if (!arquivo) return;
    const msg = validarImagem(arquivo);
    if (msg) return mostrar("erro", msg);
    setEnviandoFoto(true);
    try {
      const url = await enviarImagem(arquivo);
      setValue("imagem_url", url, { shouldDirty: true });
    } catch (e) {
      mostrar("erro", e instanceof Error ? e.message : "Falha ao enviar a imagem.");
    } finally {
      setEnviandoFoto(false);
    }
  }

  async function ocultarOuPublicar(p: Projeto) {
    const novo: StatusProjeto = p.status === "publicado" ? "oculto" : "publicado";
    setOcupado(p.id);
    const error = await atualizarStatus(p.id, novo);
    setOcupado(null);
    if (error) return mostrar("erro", `Não foi possível alterar: ${error.message}`);
    mostrar("sucesso", novo === "oculto" ? "Projeto ocultado do site." : "Projeto publicado no site.");
    void qc.invalidateQueries({ queryKey: chaves.projetos });
  }

  async function confirmarExclusao() {
    if (!excluir) return;
    setOcupado(excluir.id);
    const error = await excluirProjeto(excluir.id);
    setOcupado(null);
    setExcluir(null);
    if (error) return mostrar("erro", `Não foi possível excluir: ${error.message}`);
    mostrar("sucesso", "Projeto excluído.");
    void qc.invalidateQueries({ queryKey: chaves.projetos });
  }

  if (!permitido) {
    return (
      <div className={cn(CARTAO, "mx-auto my-8 flex max-w-md flex-col items-center gap-2.5 p-8 text-center text-brand")}>
        <Lock size={28} aria-hidden="true" />
        <p className="m-0 font-extrabold">Você não tem permissão para gerenciar projetos.</p>
      </div>
    );
  }

  const indicadores: { rotulo: string; valor: number; filtro: "" | StatusProjeto }[] = [
    { rotulo: "Todos", valor: contas.total, filtro: "" },
    { rotulo: "Publicados", valor: contas.publicados, filtro: "publicado" },
    { rotulo: "Rascunhos", valor: contas.rascunhos, filtro: "rascunho" },
    { rotulo: "Ocultos", valor: contas.ocultos, filtro: "oculto" },
  ];

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="m-0 text-2xl font-black text-ink">Projetos e campanhas</h2>
          <p className="mt-1 text-sm text-zinc-600">Cadastre, edite, oculte ou exclua os projetos que aparecem em /projetos.</p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variante="secundario" onClick={() => void refetch()} disabled={isFetching}>
            <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} aria-hidden="true" /> Atualizar
          </Button>
          <Button type="button" onClick={abrirNovo}>
            <Plus size={16} aria-hidden="true" /> Novo projeto
          </Button>
        </div>
      </header>

      <ul className="grid list-none grid-cols-2 gap-3 p-0 lg:grid-cols-4">
        {indicadores.map((i) => (
          <li key={i.rotulo}>
            <button
              type="button"
              onClick={() => setFStatus(i.filtro)}
              className={cn(CARTAO, "flex w-full cursor-pointer items-center gap-3 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-card-hover", fStatus === i.filtro && "border-brand")}
            >
              <FolderKanban size={22} className="text-brand" aria-hidden="true" />
              <div>
                <strong className="block text-xl font-black text-ink">{i.valor}</strong>
                <span className="text-xs font-bold text-zinc-500">{i.rotulo}</span>
              </div>
            </button>
          </li>
        ))}
      </ul>

      <div className={cn(CARTAO, "grid grid-cols-[minmax(0,1fr)_auto] gap-2.5 p-3 sm:grid-cols-[minmax(0,1fr)_13rem]")}>
        <label className="relative min-w-0">
          <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
          <input className={cn(SELECT, "w-full pl-9")} value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por título, descrição ou meta" aria-label="Buscar projetos" />
        </label>
        <select className={SELECT} value={fStatus} onChange={(e) => setFStatus(e.target.value as "" | StatusProjeto)} aria-label="Filtrar por situação">
          <option value="">Todas as situações</option>
          <option value="publicado">Publicados</option>
          <option value="rascunho">Rascunhos</option>
          <option value="oculto">Ocultos</option>
        </select>
      </div>

      {carregando ? (
        <ul className="grid list-none gap-3 p-0">
          {Array.from({ length: 3 }).map((_, i) => (
            <li key={i} className={cn(CARTAO, "grid animate-pulse grid-cols-[5rem_minmax(0,1fr)] items-center gap-4 p-3.5")}>
              <div className="h-16 rounded-xl bg-zinc-100" />
              <div className="h-4 w-2/3 rounded bg-zinc-100" />
            </li>
          ))}
        </ul>
      ) : erroQuery ? (
        <div className={VAZIO}>
          <p className="m-0 font-bold text-danger">{erroDaConsulta(erroQuery)}</p>
          <Button type="button" variante="secundario" onClick={() => void refetch()}>Tentar de novo</Button>
        </div>
      ) : filtrados.length === 0 ? (
        <div className={VAZIO}>
          <FolderKanban size={28} aria-hidden="true" />
          <p className="m-0 font-bold text-ink">Nenhum projeto por aqui ainda.</p>
          <p className="m-0 text-sm">Cadastre o primeiro para ele aparecer nesta lista e, se estiver publicado, no site.</p>
        </div>
      ) : (
        <ul className="grid list-none gap-3 p-0">
          {filtrados.map((p) => (
            <li key={p.id} className={cn(CARTAO, "grid grid-cols-[4.5rem_minmax(0,1fr)] items-start gap-3 p-3.5 sm:grid-cols-[6rem_minmax(0,1fr)] sm:items-center")}>
              <div className="aspect-square overflow-hidden rounded-xl bg-brand-mint">
                {p.imagem_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.imagem_url} alt="" className="size-full object-cover" />
                ) : (
                  <div className="grid size-full place-items-center text-brand/40" aria-hidden="true"><FolderKanban size={22} /></div>
                )}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="m-0 truncate text-base font-extrabold text-ink">{p.titulo}</h3>
                  <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-[0.7rem] font-extrabold", COR_STATUS[p.status])}>
                    {ROTULO_STATUS_PROJETO[p.status]}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-zinc-600">{p.descricao}</p>
                <p className="mt-1 text-xs text-zinc-500">
                  {p.data_inicio || p.data_fim ? `${dataProjetoBR(p.data_inicio)}${p.data_fim ? ` a ${dataProjetoBR(p.data_fim)}` : ""}` : "Sem data"}
                  {p.meta ? ` · ${p.meta}` : ""}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button type="button" className={BOTAO_ACAO} onClick={() => abrirEdicao(p)} title="Editar"><Pencil size={15} aria-hidden="true" /><span className={TEXTO_ACAO}>Editar</span></button>
                  <button type="button" className={BOTAO_ACAO} onClick={() => void ocultarOuPublicar(p)} disabled={ocupado === p.id} title={p.status === "publicado" ? "Ocultar do site" : "Publicar no site"}>
                    {p.status === "publicado" ? <EyeOff size={15} aria-hidden="true" /> : <Send size={15} aria-hidden="true" />}
                    <span className={TEXTO_ACAO}>{p.status === "publicado" ? "Ocultar" : "Publicar"}</span>
                  </button>
                  {p.status === "publicado" && (
                    <a href={`/projetos/${p.slug}`} target="_blank" rel="noopener noreferrer" title="Ver no site" className={BOTAO_ACAO}><ExternalLink size={15} aria-hidden="true" /><span className={TEXTO_ACAO}>Ver</span></a>
                  )}
                  <button type="button" className={cn(BOTAO_ACAO, "text-danger hover:border-red-200 hover:bg-danger-soft hover:text-danger")} onClick={() => setExcluir(p)} title="Excluir">
                    <Trash2 size={15} aria-hidden="true" /><span className={TEXTO_ACAO}>Excluir</span>
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <PainelLateral
        aberto={!!editor}
        titulo={editor?.titulo ?? ""}
        onFechar={() => setEditor(null)}
        rodape={
          <>
            <Button type="button" variante="secundario" onClick={() => setEditor(null)}>Cancelar</Button>
            <Button type="submit" form="form-projeto" disabled={isSubmitting || enviandoFoto}>
              {(isSubmitting || enviandoFoto) && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
              Salvar
            </Button>
          </>
        }
      >
        <form id="form-projeto" className="flex flex-col gap-4" onSubmit={handleSubmit(aoSalvar)} noValidate>
          <label className="flex flex-col gap-1.5">
            <span className={ROTULO}>Título *</span>
            <input className={CONTROLE} {...register("titulo")} onBlur={(e) => {
              const atual = form.getValues("slug");
              if (!atual && e.target.value) setValue("slug", gerarSlug(e.target.value));
            }} />
            {errors.titulo && <p role="alert" className="m-0 text-xs font-medium text-danger">{errors.titulo.message}</p>}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={ROTULO}>Endereço no site (slug)</span>
            <input className={CONTROLE} {...register("slug")} placeholder={gerarSlug(tituloWatch || "projeto") || "projeto"} />
            {errors.slug && <p role="alert" className="m-0 text-xs font-medium text-danger">{errors.slug.message}</p>}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={ROTULO}>Descrição curta *</span>
            <textarea className={cn(CONTROLE, "min-h-24 resize-y")} maxLength={500} {...register("descricao")} />
            {errors.descricao && <p role="alert" className="m-0 text-xs font-medium text-danger">{errors.descricao.message}</p>}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={ROTULO}>Texto completo (opcional)</span>
            <textarea className={cn(CONTROLE, "min-h-36 resize-y")} {...register("conteudo")} />
            {errors.conteudo && <p role="alert" className="m-0 text-xs font-medium text-danger">{errors.conteudo.message}</p>}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={ROTULO}>Meta ou objetivo (opcional)</span>
            <input className={CONTROLE} {...register("meta")} placeholder="Ex.: 2 toneladas de recicláveis em 2026" />
            {errors.meta && <p role="alert" className="m-0 text-xs font-medium text-danger">{errors.meta.message}</p>}
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="flex flex-col gap-1.5">
              <span className={ROTULO}>Situação *</span>
              <select className={CONTROLE} {...register("status")}>
                <option value="rascunho">Rascunho</option>
                <option value="publicado">Publicado</option>
                <option value="oculto">Oculto</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={ROTULO}>Data de início</span>
              <input className={CONTROLE} type="date" {...register("data_inicio")} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={ROTULO}>Data final</span>
              <input className={CONTROLE} type="date" {...register("data_fim")} />
              {errors.data_fim && <p role="alert" className="m-0 text-xs font-medium text-danger">{errors.data_fim.message}</p>}
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <span className={ROTULO}>Imagem de capa</span>
            {imagemUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imagemUrl} alt="" className="max-h-48 w-full rounded-2xl object-cover" />
            )}
            <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-sm font-bold text-zinc-700">
              {enviandoFoto ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />}
              {enviandoFoto ? "Enviando…" : "Enviar imagem"}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" disabled={enviandoFoto} onChange={(e) => void aoEscolherFoto(e.target.files?.[0])} />
            </label>
            <p className="m-0 text-xs text-zinc-500">JPG, PNG, WEBP ou GIF, até 5 MB (igual às notícias).</p>
            <input type="hidden" {...register("imagem_url")} />
          </div>
        </form>
      </PainelLateral>

      <ConfirmDialog
        aberto={!!excluir}
        titulo="Excluir projeto?"
        mensagem={`“${excluir?.titulo ?? ""}” será apagado de vez. Se quiser só tirar do site, use “Ocultar”.`}
        textoConfirmar="Excluir"
        perigo
        carregando={!!excluir && ocupado === excluir.id}
        onConfirmar={() => void confirmarExclusao()}
        onCancelar={() => setExcluir(null)}
      />
    </div>
  );
}
