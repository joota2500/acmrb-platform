"use client";

/**
 * Portão de verificação em duas etapas (TOTP) do painel
 * ------------------------------------------------------------
 * Contas de admin e superiores precisam de UM app autenticador
 * cadastrado e, depois, informar o código a cada sessão (aal2).
 * Se já existe um fator TOTP verificado, esta tela só pede o código
 * (nunca cadastra um segundo). Se não existe, limpa cadastros
 * inacabados e então gera UM QR + chave. Visitantes não passam por aqui.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, LogOut, ShieldCheck, Smartphone } from "lucide-react";
import { supabase } from "@/lib/supabase";
import Button from "@/components/ui/Button";
import MarcaPainel from "@/components/auth/MarcaPainel";
import { cn } from "@/utils/cn";
import { esquemaCodigoMfa } from "@/lib/validacoes";
import {
  confirmarCodigoNosFatores,
  desafiarEConfirmar,
  fatoresParaTentar,
  limparNaoVerificados,
  listarFatores,
  mensagemErroMfa,
  totpVerificados,
} from "@/lib/mfaPainel";

type Estado = "verificando" | "cadastrar" | "pedir" | "ok" | "erro";

export default function MfaPortao({ children, onSair }: { children: React.ReactNode; onSair: () => void }) {
  const [estado, setEstado] = useState<Estado>("verificando");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [variosFatores, setVariosFatores] = useState(false);
  const [cadastro, setCadastro] = useState<{ id: string; qr: string; segredo: string } | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const enrolando = useRef(false);
  const form = useForm({
    resolver: zodResolver(esquemaCodigoMfa),
    defaultValues: { codigo: "" },
  });
  const { register, handleSubmit, setValue, watch, reset, formState: { errors, isSubmitting } } = form;
  const codigo = watch("codigo");

  const checar = useCallback(async () => {
    setErro("");
    setAviso("");
    setVariosFatores(false);
    setCadastro(null);
    reset({ codigo: "" });
    setEstado("verificando");
    const [aal, fatores] = await Promise.all([
      supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
      listarFatores(),
    ]);
    if (aal.error || fatores.erro || !fatores.lista) {
      setErro(fatores.erro ?? mensagemErroMfa(aal.error, "listar"));
      setEstado("erro");
      return;
    }
    const verificados = totpVerificados(fatores.lista);
    if (verificados.length === 0) {
      setEstado("cadastrar");
      return;
    }
    setVariosFatores(verificados.length > 1);
    // Com fator verificado, pede o código enquanto a sessão ainda está em aal1
    // (não depende só de nextLevel, para não pular o desafio por engano).
    setEstado(aal.data?.currentLevel === "aal2" ? "ok" : "pedir");
  }, [reset]);

  useEffect(() => {
    void checar();
  }, [checar]);

  async function iniciarCadastro() {
    if (enrolando.current || ocupado) return;
    enrolando.current = true;
    setOcupado(true);
    setErro("");
    try {
      const { lista, erro: erroLista } = await listarFatores();
      if (erroLista || !lista) {
        setErro(erroLista ?? mensagemErroMfa(null, "listar"));
        return;
      }
      const verificados = totpVerificados(lista);
      if (verificados.length > 0) {
        // Já tem autenticador: nunca cria o segundo.
        setCadastro(null);
        setVariosFatores(verificados.length > 1);
        setEstado("pedir");
        setAviso("Esta conta já tem um autenticador. Digite o código de 6 dígitos do Google Authenticator.");
        return;
      }
      const falhaLimpeza = await limparNaoVerificados(lista);
      if (falhaLimpeza) {
        setErro(falhaLimpeza);
        return;
      }
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: `ACMRB Painel ${Date.now()}`,
      });
      if (error || !data) {
        setErro(mensagemErroMfa(error, "cadastrar"));
        return;
      }
      // Usa o id devolvido pelo enroll (não outro fator da lista).
      setCadastro({ id: data.id, qr: data.totp.qr_code, segredo: data.totp.secret });
      reset({ codigo: "" });
    } catch (erro) {
      setErro(mensagemErroMfa(erro as { message?: string }, "cadastrar"));
    } finally {
      enrolando.current = false;
      setOcupado(false);
    }
  }

  async function confirmarCadastro(dados: { codigo: string }) {
    if (!cadastro) {
      setErro("O cadastro do app expirou nesta tela. Toque em “Tentar de novo” e leia o QR outra vez.");
      return;
    }
    setErro("");
    setOcupado(true);
    try {
      const resultado = await desafiarEConfirmar(cadastro.id, dados.codigo);
      if (!resultado.ok) {
        setErro(resultado.erro);
        return;
      }
      setCadastro(null);
      if (resultado.precisaRevalidar) {
        await checar();
        return;
      }
      setAviso("App autenticador cadastrado. Nas próximas entradas o painel vai pedir só o código.");
      setEstado("ok");
    } catch (erro) {
      setErro(mensagemErroMfa(erro as { message?: string }, "verificar"));
    } finally {
      setOcupado(false);
    }
  }

  async function verificar(dados: { codigo: string }) {
    setErro("");
    setOcupado(true);
    try {
      const { lista, erro: erroLista } = await listarFatores();
      if (erroLista || !lista) {
        setErro(erroLista ?? mensagemErroMfa(null, "listar"));
        return;
      }
      const fatores = fatoresParaTentar(lista);
      if (fatores.length === 0) {
        setCadastro(null);
        setEstado("cadastrar");
        setErro("Não encontramos um autenticador confirmado nesta conta. Você pode cadastrar o Google Authenticator agora.");
        return;
      }
      // Tenta o mais recente primeiro e, se o código não bater, os outros
      // já confirmados (conta com mais de um autenticador).
      setVariosFatores(fatores.length > 1);
      const resultado = await confirmarCodigoNosFatores(fatores, dados.codigo);
      if (!resultado.ok) {
        setErro(resultado.erro);
        return;
      }
      if (resultado.precisaRevalidar) {
        await checar();
        return;
      }
      setEstado("ok");
    } catch (erro) {
      setErro(mensagemErroMfa(erro as { message?: string }, "verificar"));
    } finally {
      setOcupado(false);
    }
  }

  const botaoSair = (
    <button
      type="button"
      onClick={onSair}
      className="mx-auto inline-flex cursor-pointer items-center gap-1.5 rounded-md text-xs font-semibold text-ink-muted hover:text-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:text-sm"
    >
      <LogOut size={15} aria-hidden="true" /> Sair e voltar
    </button>
  );

  if (estado === "ok") return <>{children}</>;

  return (
    <main className="relative isolate flex h-dvh items-center justify-center overflow-hidden bg-linear-to-br from-emerald-950 via-brand-dark to-emerald-900 px-4 py-3 sm:p-6">
      <span aria-hidden="true" className="pointer-events-none absolute -left-24 top-0 -z-10 size-64 rounded-full bg-emerald-500/20 blur-3xl" />
      {estado === "verificando" ? (
        <Loader2 className="animate-spin text-emerald-300" aria-label="Verificando segurança" />
      ) : estado === "erro" ? (
        <div className="flex w-full max-w-[24rem] flex-col gap-3 rounded-3xl border border-white/20 bg-white p-5 text-center shadow-pop sm:p-7">
          <MarcaPainel compacta />
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-mint text-leaf">
            <ShieldCheck size={22} aria-hidden="true" />
          </span>
          <h1 className="text-lg font-black text-ink">Não foi possível verificar</h1>
          <p className="text-sm leading-relaxed text-zinc-800">{erro}</p>
          <Button type="button" larguraTotal onClick={() => void checar()}>Tentar de novo</Button>
          {botaoSair}
        </div>
      ) : estado === "cadastrar" ? (
        <div className="flex w-full max-w-[28rem] flex-col gap-3 overflow-y-auto rounded-3xl border border-white/20 bg-white p-4 text-left shadow-pop sm:gap-4 sm:p-7">
          <div className="flex justify-center">
            <MarcaPainel compacta />
          </div>
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-mint text-leaf">
            <Smartphone size={22} aria-hidden="true" />
          </span>
          <div className="text-center">
            <h1 className="text-lg font-black leading-tight tracking-tight text-ink sm:text-[1.3rem]">Ative o app autenticador</h1>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-800">
              Para entrar no painel, as contas de administrador precisam da verificação em duas etapas.
              Cadastre só um app (Google Authenticator no iPhone) uma vez. Depois, a cada
              entrada, o painel pede só o código de 6 dígitos. Sua senha continua valendo: nada é bloqueado sem
              um caminho para seguir.
            </p>
          </div>
          {cadastro ? (
            <form onSubmit={handleSubmit(confirmarCadastro)} noValidate className="flex flex-col gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cadastro.qr} alt="QR code para o app autenticador" className="mx-auto size-44 rounded-2xl border border-line bg-white p-2" />
              <p className="text-sm text-zinc-800">1. Leia o QR no app. Sem câmera? Digite esta chave:</p>
              <code className="block break-all rounded-xl bg-zinc-50 p-2 text-xs text-ink">{cadastro.segredo}</code>
              <p className="text-sm text-zinc-800">2. Digite o código de 6 dígitos gerado no app:</p>
              <input
                inputMode="numeric"
                autoComplete="one-time-code"
                aria-label="Código de verificação"
                aria-invalid={!!errors.codigo || !!erro || undefined}
                placeholder="000000"
                {...register("codigo", {
                  onChange: (e) => setValue("codigo", e.target.value.replace(/\D/g, "").slice(0, 6)),
                })}
                className={cn(
                  "h-12 w-full rounded-control border bg-white pl-[0.5em] text-center text-xl font-black tracking-[0.5em] text-ink outline-none transition placeholder:text-zinc-300 focus:border-brand focus:shadow-focus",
                  erro ? "border-danger" : "border-line",
                )}
              />
              {errors.codigo && <p role="alert" className="text-xs font-medium text-danger">{errors.codigo.message}</p>}
              {erro && <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-[0.82rem] font-medium text-danger">{erro}</p>}
              <Button type="submit" larguraTotal disabled={codigo.replace(/\D/g, "").length !== 6 || isSubmitting || ocupado} carregando={isSubmitting || ocupado}>
                Confirmar e entrar no painel
              </Button>
              <Button type="button" variante="secundario" larguraTotal onClick={() => void checar()} disabled={isSubmitting || ocupado}>
                Tentar de novo
              </Button>
            </form>
          ) : (
            <>
              {erro && <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-sm font-medium text-danger">{erro}</p>}
              <Button type="button" larguraTotal onClick={() => void iniciarCadastro()} carregando={ocupado} disabled={ocupado}>
                Começar o cadastro
              </Button>
              {erro && (
                <Button type="button" variante="secundario" larguraTotal onClick={() => void checar()} disabled={ocupado}>
                  Tentar de novo
                </Button>
              )}
            </>
          )}
          {botaoSair}
        </div>
      ) : (
        <form
          onSubmit={handleSubmit(verificar)} noValidate
          className="flex w-full max-w-[24rem] flex-col gap-2.5 rounded-3xl border border-white/20 bg-white p-4 text-center shadow-pop sm:gap-3.5 sm:p-7"
        >
          <MarcaPainel compacta />
          <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-brand-mint text-leaf sm:size-12">
            <ShieldCheck size={22} aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-lg font-black leading-tight tracking-tight text-ink sm:text-[1.3rem]">Verificação em duas etapas</h1>
            <p className="mt-1 text-[0.78rem] leading-snug text-zinc-800 sm:text-[0.85rem]">Digite o código de 6 dígitos do seu Google Authenticator (a conta da ACMRB já cadastrada).</p>
          </div>
          {aviso && <p className="rounded-xl bg-brand-mint px-3 py-2 text-sm font-medium text-brand">{aviso}</p>}
          {variosFatores && (
            <p className="rounded-xl bg-amber-50 px-3 py-2 text-left text-[0.82rem] font-medium text-amber-900">
              Há mais de um autenticador nesta conta. Use o código do Google Authenticator do iPhone (conta ACMRB).
              Se o código certo for recusado, o cadastro antigo pode estar atrapalhando: saia, peça a limpeza em docs/mfa-limpeza.sql e cadastre de novo só esse app.
            </p>
          )}
          <input
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-label="Código de verificação"
            aria-invalid={!!errors.codigo || !!erro || undefined}
            placeholder="000000"
            {...register("codigo", {
              onChange: (e) => setValue("codigo", e.target.value.replace(/\D/g, "").slice(0, 6)),
            })}
            className={cn(
              "h-12 w-full rounded-control border bg-white pl-[0.5em] text-center text-xl font-black tracking-[0.5em] text-ink outline-none transition placeholder:text-zinc-300 focus:border-brand focus:shadow-focus sm:h-14 sm:text-2xl",
              erro ? "border-danger" : "border-line",
            )}
          />
          {errors.codigo && <p role="alert" className="text-xs font-medium text-danger">{errors.codigo.message}</p>}
          {erro && (
            <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-[0.82rem] font-medium text-danger">
              {erro}
            </p>
          )}
          <Button type="submit" larguraTotal className="h-10 sm:h-12" disabled={codigo.replace(/\D/g, "").length !== 6 || isSubmitting || ocupado} carregando={isSubmitting || ocupado}>
            Verificar
          </Button>
          <Button type="button" variante="secundario" larguraTotal className="h-10 sm:h-12" onClick={() => void checar()} disabled={isSubmitting || ocupado}>
            Tentar de novo
          </Button>
          {botaoSair}
        </form>
      )}
    </main>
  );
}
