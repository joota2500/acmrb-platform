"use client";

/**
 * FormAgendarColeta — pedido de coleta do visitante (/agendar-coleta)
 * ------------------------------------------------------------
 * - Sem login: convite para entrar/criar conta (PedirLogin).
 * - Admin logado: aviso para usar o painel (admins não pedem coleta).
 * - Visitante: em etapas (local, materiais, quando e conferência).
 *   Endereço geocodificado por /api/geocodificar, pino ajustável no mapa,
 *   bairro, materiais com ícone, quantidade, data/período, observações,
 *   foto opcional e telefone (máscara; só entra nas observações, sem
 *   mudar o banco). No fim, um resumo e a tela de sucesso.
 * Visual: Tailwind + ui (Input, Select, Textarea, Button, Spinner).
 */

import { useEffect, useMemo, useState, type FormEvent } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  BottleWine, Box, CalendarDays, Camera, Check, CheckCircle2, Clock, Cpu,
  Droplets, FileText, LocateFixed, MapPin, Newspaper, Recycle, Send,
  Sun, Trash2, type LucideIcon,
} from "lucide-react";

import Input, { Select, Textarea } from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import { cn } from "@/utils/cn";
import { mascaraTelefone } from "@/utils/validacao";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { geocodificar } from "@/services/apoiadoresAdmin";
import { carregarConta, telefoneValido } from "@/services/contaVisitante";
import PedirLogin from "@/components/coletas/PedirLogin";
import {
  dataBR, MATERIAIS_COLETA, PERIODOS, enviarFoto, esquemaSolicitacao, listarCalendario, validarFoto, type Periodo,
} from "@/services/coletas";

const MapaSeletor = dynamic(() => import("@/components/mapa/MapaSeletor"), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center rounded-2xl bg-emerald-50 font-bold text-leaf">Carregando mapa…</div>,
});

const QUANTIDADES = ["Até 1 saco", "2 a 5 sacos", "6 a 10 sacos", "Mais de 10 sacos", "Grande volume (carro/caminhão)"];
const OUTRO = "__outro__";

const ETAPAS = [
  { n: 1, nome: "Local" },
  { n: 2, nome: "Materiais" },
  { n: 3, nome: "Quando" },
  { n: 4, nome: "Conferir" },
] as const;

// ícone de cada tipo de material (só visual)
const ICONE_MATERIAL: Record<string, LucideIcon> = {
  "Papel/Papelão": Newspaper,
  Plástico: Recycle,
  Vidro: BottleWine,
  "Metal/Alumínio": Box,
  "Óleo de cozinha": Droplets,
  Eletrônicos: Cpu,
  Outros: FileText,
};

const ICONE_PERIODO: Record<Periodo, LucideIcon> = {
  manha: Sun,
  tarde: Clock,
  qualquer: CalendarDays,
};

export default function FormAgendarColeta() {
  const { user, perfil, loading } = useAuth();

  const [etapa, setEtapa] = useState(1);
  const [bairros, setBairros] = useState<string[]>([]);
  const [endereco, setEndereco] = useState("");
  const [bairroSel, setBairroSel] = useState("");
  const [bairroOutro, setBairroOutro] = useState("");
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [geoMsg, setGeoMsg] = useState("");
  const [buscando, setBuscando] = useState(false);
  const [localizando, setLocalizando] = useState(false);
  const [materiais, setMateriais] = useState<string[]>([]);
  const [quantidade, setQuantidade] = useState("");
  const [data, setData] = useState("");
  const [periodo, setPeriodo] = useState<Periodo>("qualquer");
  const [obs, setObs] = useState("");
  const [telefone, setTelefone] = useState("");
  const [foto, setFoto] = useState<File | null>(null);
  const [previa, setPrevia] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});
  const [enviando, setEnviando] = useState(false);
  const [erroGeral, setErroGeral] = useState("");
  const [sucessoId, setSucessoId] = useState<string | null>(null);

  // Bairros do calendário (se ainda não houver, só o campo "outro")
  useEffect(() => {
    listarCalendario()
      .then((l) => setBairros(Array.from(new Set(l.map((c) => c.bairro.trim()))).sort((a, b) => a.localeCompare(b, "pt-BR"))))
      .catch(() => setBairros([]));
  }, []);

  // preenche o telefone com o que já está na conta do visitante (se tiver)
  useEffect(() => {
    if (!user) return;
    carregarConta(user.id)
      .then((c) => {
        if (c?.telefone) setTelefone(mascaraTelefone(c.telefone));
      })
      .catch(() => undefined);
  }, [user]);

  useEffect(() => () => { if (previa) URL.revokeObjectURL(previa); }, [previa]);

  const bairro = bairroSel === OUTRO || !bairros.length ? bairroOutro : bairroSel;
  const hoje = useMemo(() => new Date().toISOString().slice(0, 10), []);

  async function localizar() {
    if (endereco.trim().length < 5) {
      setErros((e) => ({ ...e, endereco: "Digite a rua e o número antes de localizar." }));
      return;
    }
    setBuscando(true);
    setGeoMsg("");
    try {
      const r = await geocodificar({ q: endereco.trim(), bairro: bairro.trim(), cidade: "Baturité", uf: "CE" });
      if (!r.length) setGeoMsg("Endereço não encontrado. Toque no mapa para marcar o local.");
      else {
        setLat(r[0].lat);
        setLng(r[0].lng);
        setGeoMsg(`Ponto encontrado (${r[0].rotulo_precisao ?? "aproximado"}). Arraste o pino para ajustar, se precisar.`);
      }
    } catch (e) {
      setGeoMsg((e as Error).message);
    } finally {
      setBuscando(false);
    }
  }

  // marca o ponto com a localização do aparelho (a pessoa pode ajustar o pino depois)
  function usarMinhaLocalizacao() {
    if (!navigator.geolocation) {
      setGeoMsg("Seu navegador não informa a localização. Marque o ponto no mapa.");
      return;
    }
    setLocalizando(true);
    setGeoMsg("");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setLat(p.coords.latitude);
        setLng(p.coords.longitude);
        setGeoMsg("Localização atual marcada. Arraste o pino para ajustar, se precisar.");
        setLocalizando(false);
      },
      () => {
        setGeoMsg("Não foi possível usar a localização. Toque no mapa ou use Localizar.");
        setLocalizando(false);
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }

  function escolherFoto(f: File | null) {
    if (previa) URL.revokeObjectURL(previa);
    setPrevia("");
    setFoto(null);
    setErros((e) => ({ ...e, foto: "" }));
    if (!f) return;
    const erro = validarFoto(f);
    if (erro) return setErros((e) => ({ ...e, foto: erro }));
    setFoto(f);
    setPrevia(URL.createObjectURL(f));
  }

  function validarEtapa(n: number) {
    const e: Record<string, string> = {};
    if (n === 1) {
      if (bairro.trim().length < 2) e.bairro = "Escolha ou informe o bairro.";
      if (endereco.trim().length < 5) e.endereco = "Informe o endereço com rua e número.";
    }
    if (n === 2) {
      if (!materiais.length) e.materiais = "Escolha pelo menos um tipo de material.";
      if (!quantidade.trim()) e.quantidade = "Informe a quantidade aproximada.";
    }
    if (n === 3) {
      if (data && data < hoje) e.data_preferida = "A data preferida não pode estar no passado.";
      if (telefone.trim() && !telefoneValido(telefone)) e.telefone = "Informe um telefone/WhatsApp válido com DDD.";
    }
    setErros(e);
    if (Object.keys(e).length) {
      document.getElementById(`agc-${Object.keys(e)[0]}`)?.focus();
      return false;
    }
    return true;
  }

  function avancar() {
    if (!validarEtapa(etapa)) return;
    setEtapa((x) => Math.min(4, x + 1));
  }

  async function enviar(ev: FormEvent) {
    ev.preventDefault();
    if (!user || enviando) return;
    if (!validarEtapa(1) || !validarEtapa(2) || !validarEtapa(3)) {
      setEtapa(!bairro.trim() || endereco.trim().length < 5 ? 1 : !materiais.length || !quantidade ? 2 : 3);
      return;
    }
    setErroGeral("");
    // o telefone entra só no texto das observações (não cria coluna nova no banco)
    const linhaTel = telefone.trim() ? `Telefone para contato: ${mascaraTelefone(telefone)}` : "";
    const obsFinal = [obs.trim(), linhaTel].filter(Boolean).join("\n").slice(0, 1000) || null;
    const r = esquemaSolicitacao.safeParse({
      endereco, bairro, latitude: lat, longitude: lng, materiais, quantidade,
      data_preferida: data || null, periodo, observacoes: obsFinal,
    });
    if (!r.success) {
      const e: Record<string, string> = {};
      for (const i of r.error.issues) e[String(i.path[0])] ??= i.message;
      setErros(e);
      setErroGeral("Confira os dados destacados antes de enviar.");
      return;
    }
    setErros({});
    setEnviando(true);
    try {
      const foto_path = foto ? await enviarFoto(user.id, foto) : null;
      const { data: novo, error } = await supabase
        .from("coleta_solicitacoes")
        .insert({ ...r.data, auth_user_id: user.id, foto_path })
        .select("id")
        .single();
      if (error || !novo) throw new Error("Não foi possível enviar o pedido. Tente de novo em instantes.");
      setSucessoId(novo.id);
    } catch (e) {
      setErroGeral((e as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  if (loading) return <Spinner centralizado />;
  if (!user || !perfil) return <PedirLogin />;
  if (perfil.tipo === "admin") {
    return (
      <PedirLogin
        titulo="Você está com uma conta administrativa"
        texto="Pedidos de coleta são feitos por contas de visitante. Pelo painel você acompanha e responde todos os pedidos."
        aviso="Para testar como visitante, saia e entre com uma conta de visitante."
      />
    );
  }

  if (sucessoId) {
    return (
      <div className="rounded-3xl border border-brand-line/60 bg-white p-5 text-center shadow-[0_10px_28px_-22px_rgb(46_94_78/0.5)] sm:p-8">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-brand-mint text-leaf" aria-hidden="true">
          <CheckCircle2 size={34} />
        </span>
        <h2 className="mt-4 text-2xl font-black text-ink">Pedido enviado!</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft sm:text-base">
          A equipe da ACMRB vai conferir os dados e você acompanha o andamento em “Minhas coletas”.
        </p>
        <dl className="mx-auto mt-5 grid max-w-md gap-2 rounded-2xl bg-brand-soft p-4 text-left text-sm text-ink">
          <div className="flex justify-between gap-3"><dt className="text-ink-muted">Bairro</dt><dd className="font-bold">{bairro}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-ink-muted">Endereço</dt><dd className="text-right font-bold">{endereco}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-ink-muted">Materiais</dt><dd className="text-right font-bold">{materiais.join(", ")}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-ink-muted">Quantidade</dt><dd className="font-bold">{quantidade}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-ink-muted">Quando</dt><dd className="text-right font-bold">{data ? dataBR(data) : "A combinar"} · {PERIODOS[periodo]}</dd></div>
        </dl>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
          <Button
            variante="contorno"
            onClick={() => {
              setSucessoId(null);
              setEtapa(1);
              setMateriais([]);
              setQuantidade("");
              setData("");
              setPeriodo("qualquer");
              setObs("");
              setFoto(null);
              if (previa) URL.revokeObjectURL(previa);
              setPrevia("");
              setErroGeral("");
            }}
          >
            Fazer outro pedido
          </Button>
          <Button href={`/minhas-coletas?pedido=${sucessoId}&novo=1`} tamanho="grande">
            Ver meu pedido
          </Button>
        </div>
      </div>
    );
  }

  const alternar = (m: string) => setMateriais((l) => (l.includes(m) ? l.filter((x) => x !== m) : [...l, m]));

  return (
    <form className="flex flex-col gap-4" onSubmit={enviar} noValidate>
      {/* indicador das etapas */}
      <ol className="grid grid-cols-4 gap-1 sm:gap-2" aria-label="Etapas do pedido">
        {ETAPAS.map((e) => {
          const feita = etapa > e.n;
          const atual = etapa === e.n;
          return (
            <li key={e.n} className="flex min-w-0 flex-col items-center gap-1">
              <span
                className={cn(
                  "grid size-8 place-items-center rounded-full text-xs font-black sm:size-9 sm:text-sm",
                  feita && "bg-leaf text-white",
                  atual && "bg-brand text-white ring-4 ring-brand/15",
                  !feita && !atual && "bg-zinc-100 text-zinc-500",
                )}
              >
                {feita ? <Check size={16} aria-hidden="true" /> : e.n}
              </span>
              <span className={cn("text-[0.65rem] font-bold sm:text-xs", atual ? "text-brand" : "text-ink-muted")}>{e.nome}</span>
            </li>
          );
        })}
      </ol>

      {/* 1. Local */}
      {etapa === 1 && (
        <fieldset className={BLOCO}>
          <legend className={TITULO_BLOCO}>
            <MapPin size={18} aria-hidden="true" /> Onde buscar
          </legend>

          <div className="grid gap-3.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <label className={CAMPO}>
              Bairro
              {bairros.length ? (
                <Select id="agc-bairro" value={bairroSel} onChange={(e) => setBairroSel(e.target.value)} invalido={!!erros.bairro}>
                  <option value="">Escolha o bairro…</option>
                  {bairros.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                  <option value={OUTRO}>Outro bairro</option>
                </Select>
              ) : (
                <Input id="agc-bairro" value={bairroOutro} maxLength={80} onChange={(e) => setBairroOutro(e.target.value)} placeholder="Seu bairro" invalido={!!erros.bairro} />
              )}
              {bairroSel === OUTRO && bairros.length > 0 && (
                <Input value={bairroOutro} maxLength={80} onChange={(e) => setBairroOutro(e.target.value)} placeholder="Digite o bairro" aria-label="Nome do bairro" />
              )}
              {erros.bairro && <span className={ERRO}>{erros.bairro}</span>}
            </label>

            <label className={CAMPO}>
              Endereço (rua, número e referência)
              <div className="flex gap-2">
                <Input
                  id="agc-endereco"
                  value={endereco}
                  maxLength={200}
                  autoComplete="street-address"
                  onChange={(e) => setEndereco(e.target.value)}
                  placeholder="Ex.: Rua Kaolim, 252"
                  invalido={!!erros.endereco}
                  className="min-w-0 flex-1"
                />
                <Button variante="secundario" onClick={() => void localizar()} disabled={buscando} className="shrink-0 whitespace-nowrap">
                  {buscando ? <Spinner tamanho={16} /> : <LocateFixed size={16} aria-hidden="true" />}
                  <span className="max-sm:hidden">Localizar</span>
                </Button>
              </div>
              {erros.endereco && <span className={ERRO}>{erros.endereco}</span>}
            </label>
          </div>

          <div className="h-[clamp(220px,38dvh,360px)] [&_.mapa-wrap--seletor]:h-full">
            <MapaSeletor latitude={lat} longitude={lng} categoria="Coleta" onChange={(a, b) => { setLat(a); setLng(b); setGeoMsg("Ponto marcado no mapa."); }} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="m-0 flex-1 text-xs text-ink-muted" aria-live="polite">
              {geoMsg || "Use “Localizar”, “Estou aqui” ou toque no mapa para marcar o local. O pino pode ser arrastado."}
            </p>
            <Button type="button" variante="contorno" onClick={usarMinhaLocalizacao} disabled={localizando} className="shrink-0">
              {localizando ? <Spinner tamanho={16} /> : <LocateFixed size={16} aria-hidden="true" />}
              Estou aqui
            </Button>
          </div>
        </fieldset>
      )}

      {/* 2. Material */}
      {etapa === 2 && (
        <fieldset className={BLOCO}>
          <legend className={TITULO_BLOCO}>O que vamos recolher</legend>
          <div className={CAMPO}>
            <span id="agc-materiais-rotulo">Tipos de material</span>
            <div id="agc-materiais" className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-labelledby="agc-materiais-rotulo" tabIndex={-1}>
              {MATERIAIS_COLETA.map((m) => {
                const Icone = ICONE_MATERIAL[m] ?? Recycle;
                const ativo = materiais.includes(m);
                return (
                  <button key={m} type="button" aria-pressed={ativo} className={chip(ativo)} onClick={() => alternar(m)}>
                    <Icone size={16} aria-hidden="true" />
                    <span className="min-w-0 leading-tight">{m}</span>
                    {ativo && <CheckCircle2 size={14} className="ml-auto shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            {erros.materiais && <span className={ERRO}>{erros.materiais}</span>}
          </div>
          <label className={CAMPO}>
            Quantidade aproximada
            <Select id="agc-quantidade" value={quantidade} onChange={(e) => setQuantidade(e.target.value)} invalido={!!erros.quantidade}>
              <option value="">Escolha…</option>
              {QUANTIDADES.map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </Select>
            {erros.quantidade && <span className={ERRO}>{erros.quantidade}</span>}
          </label>
        </fieldset>
      )}

      {/* 3. Quando */}
      {etapa === 3 && (
        <fieldset className={BLOCO}>
          <legend className={TITULO_BLOCO}>Quando prefere</legend>
          <div className="grid gap-3.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <label className={CAMPO}>
              Data preferida (opcional)
              <Input id="agc-data_preferida" type="date" min={hoje} value={data} onChange={(e) => setData(e.target.value)} invalido={!!erros.data_preferida} />
              {erros.data_preferida && <span className={ERRO}>{erros.data_preferida}</span>}
            </label>
            <div className={CAMPO}>
              <span>Período</span>
              <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Período">
                {(Object.keys(PERIODOS) as Periodo[]).map((p) => {
                  const Icone = ICONE_PERIODO[p];
                  return (
                    <button key={p} type="button" role="radio" aria-checked={periodo === p} className={chip(periodo === p)} onClick={() => setPeriodo(p)}>
                      <Icone size={15} aria-hidden="true" /> {PERIODOS[p]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <label className={CAMPO}>
            Telefone para contato (opcional)
            <Input
              id="agc-telefone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={telefone}
              maxLength={16}
              onChange={(e) => setTelefone(mascaraTelefone(e.target.value))}
              placeholder="(85) 99999-9999"
              invalido={!!erros.telefone}
            />
            {erros.telefone ? (
              <span className={ERRO}>{erros.telefone}</span>
            ) : (
              <span className="text-xs font-medium text-ink-muted">Já preenchemos com o da sua conta, se houver. Vale só para este pedido.</span>
            )}
          </label>

          <label className={CAMPO}>
            Observações (opcional)
            <Textarea id="agc-observacoes" rows={3} maxLength={1000} value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Ex.: material separado na garagem; tocar o interfone." className="resize-y" />
            <span className="self-end text-xs font-medium text-zinc-400">{obs.length}/1000</span>
          </label>

          <div className={CAMPO}>
            <span>Foto do material (opcional)</span>
            {previa ? (
              <div className="flex flex-wrap items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={previa} alt="Prévia da foto do material" className="h-24 w-32 rounded-xl border border-zinc-200 object-cover" />
                <Button variante="secundario" onClick={() => escolherFoto(null)}>
                  <Trash2 size={15} aria-hidden="true" /> Remover
                </Button>
              </div>
            ) : (
              <label className="relative flex cursor-pointer items-center gap-3 rounded-2xl border-[1.5px] border-dashed border-brand-line bg-green-50 p-4 text-sm font-semibold text-emerald-800 focus-within:outline-3 focus-within:outline-brand/30">
                <Camera size={20} aria-hidden="true" />
                <span>Toque para escolher uma foto (JPG, PNG ou WEBP, até 5 MB)</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => escolherFoto(e.target.files?.[0] ?? null)} className="absolute inset-0 cursor-pointer opacity-0" />
              </label>
            )}
            {erros.foto && <span className={ERRO}>{erros.foto}</span>}
          </div>
        </fieldset>
      )}

      {/* 4. Resumo */}
      {etapa === 4 && (
        <section className={BLOCO} aria-labelledby="agc-resumo">
          <h2 id="agc-resumo" className={TITULO_BLOCO}>
            <CheckCircle2 size={18} aria-hidden="true" /> Confira antes de enviar
          </h2>
          <dl className="grid gap-2 text-sm">
            {[
              { rotulo: "Bairro", valor: bairro, etapa: 1 },
              { rotulo: "Endereço", valor: endereco, etapa: 1 },
              { rotulo: "Ponto no mapa", valor: lat != null && lng != null ? "Marcado" : "Não marcado (opcional)", etapa: 1 },
              { rotulo: "Materiais", valor: materiais.join(", "), etapa: 2 },
              { rotulo: "Quantidade", valor: quantidade, etapa: 2 },
              { rotulo: "Data preferida", valor: data ? dataBR(data) : "A combinar", etapa: 3 },
              { rotulo: "Período", valor: PERIODOS[periodo], etapa: 3 },
              { rotulo: "Telefone", valor: telefone.trim() || "Não informado", etapa: 3 },
              { rotulo: "Observações", valor: obs.trim() || "—", etapa: 3 },
              { rotulo: "Foto", valor: foto ? foto.name : "Sem foto", etapa: 3 },
            ].map((item) => (
              <div key={item.rotulo} className="flex items-start justify-between gap-3 rounded-2xl bg-surface-alt px-3 py-2.5">
                <div className="min-w-0">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-muted">{item.rotulo}</dt>
                  <dd className="mt-0.5 font-bold text-ink">{item.valor}</dd>
                </div>
                <button type="button" className="shrink-0 text-xs font-bold text-brand underline" onClick={() => setEtapa(item.etapa)}>
                  Alterar
                </button>
              </div>
            ))}
          </dl>
        </section>
      )}

      {erroGeral && (
        <p className="rounded-2xl bg-danger-soft px-4 py-3 text-sm text-danger" role="alert">
          {erroGeral}
        </p>
      )}

      <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center">
          {etapa > 1 ? (
            <Button type="button" variante="contorno" onClick={() => setEtapa((e) => e - 1)}>
              Voltar
            </Button>
          ) : (
            <Link href="/calendario-coleta" className="text-center text-sm font-bold text-brand underline sm:text-left">
              Ver calendário do meu bairro
            </Link>
          )}
        </div>
        {etapa < 4 ? (
          <Button type="button" tamanho="grande" onClick={avancar} className="w-full sm:w-auto">
            Continuar
          </Button>
        ) : (
          <Button type="submit" tamanho="grande" carregando={enviando} className="w-full sm:w-auto">
            {!enviando && <Send size={18} aria-hidden="true" />}
            {enviando ? "Enviando…" : "Enviar pedido de coleta"}
          </Button>
        )}
      </div>
    </form>
  );
}

// ----- Classes repetidas do formulário -----
const BLOCO = "flex min-w-0 flex-col gap-3.5 rounded-3xl border border-brand-line/60 bg-white p-4 shadow-[0_10px_28px_-22px_rgb(46_94_78/0.5)] sm:p-5";
const TITULO_BLOCO = "inline-flex items-center gap-2 px-1 text-base font-black text-emerald-900";
const CAMPO = "flex min-w-0 flex-col gap-1.5 text-sm font-bold text-zinc-700";
const ERRO = "text-xs font-semibold text-red-600";

/** Botão de escolha (material, período): verde quando marcado */
const chip = (ativo: boolean) =>
  cn(
    "inline-flex min-h-11 items-center gap-1.5 rounded-2xl border-[1.5px] px-3 py-2 text-left text-[0.8rem] font-bold transition sm:text-sm",
    ativo ? "border-brand bg-brand text-white" : "border-brand-line/60 bg-white text-zinc-700 hover:border-emerald-300",
  );
