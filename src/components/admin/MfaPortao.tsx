"use client";

/**
 * Portão de verificação em duas etapas (TOTP) do painel
 * ------------------------------------------------------------
 * Contas de admin e superiores precisam ter o app autenticador
 * cadastrado e, depois, informar o código a cada sessão (aal2).
 * Se ainda não cadastrou, esta tela orienta o cadastro (QR + código)
 * em vez de barrar sem saída. Visitantes não passam por aqui.
 * Quem já cadastrou e a sessão ainda está em aal1 vê só o pedido do código.
 */

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, LogOut, ShieldCheck, Smartphone } from "lucide-react";
import { supabase } from "@/lib/supabase";
import Button from "@/components/ui/Button";
import { cn } from "@/utils/cn";
import { esquemaCodigoMfa } from "@/lib/validacoes";

type Estado = "verificando" | "cadastrar" | "pedir" | "ok" | "erro";

export default function MfaPortao({ children, onSair }: { children: React.ReactNode; onSair: () => void }) {
  const [estado, setEstado] = useState<Estado>("verificando");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [cadastro, setCadastro] = useState<{ id: string; qr: string; segredo: string } | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const form = useForm({
    resolver: zodResolver(esquemaCodigoMfa),
    defaultValues: { codigo: "" },
  });
  const { register, handleSubmit, setValue, watch, reset, formState: { errors, isSubmitting } } = form;
  const codigo = watch("codigo");

  const checar = useCallback(async () => {
    setErro("");
    setEstado("verificando");
    const [aal, fatores] = await Promise.all([
      supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
      supabase.auth.mfa.listFactors(),
    ]);
    if (aal.error || fatores.error) {
      setErro("Não foi possível verificar a segurança agora. Tente de novo, sem sair da conta.");
      setEstado("erro");
      return;
    }
    const verificado = fatores.data?.totp.find((f) => f.status === "verified");
    if (!verificado) {
      setEstado("cadastrar");
      return;
    }
    const precisaCodigo = aal.data?.nextLevel === "aal2" && aal.data.currentLevel !== "aal2";
    setEstado(precisaCodigo ? "pedir" : "ok");
  }, []);

  useEffect(() => {
    void checar();
  }, [checar]);

  async function iniciarCadastro() {
    setOcupado(true);
    setErro("");
    try {
      const { data: lista } = await supabase.auth.mfa.listFactors();
      for (const f of lista?.all ?? []) {
        if (f.status !== "verified") await supabase.auth.mfa.unenroll({ factorId: f.id });
      }
      const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: `ACMRB ${Date.now()}` });
      if (error || !data) {
        setErro("Não foi possível começar o cadastro. Confira se o MFA está ligado no Supabase (Authentication → MFA) e tente de novo.");
        return;
      }
      setCadastro({ id: data.id, qr: data.totp.qr_code, segredo: data.totp.secret });
      reset({ codigo: "" });
    } finally {
      setOcupado(false);
    }
  }

  async function confirmarCadastro(dados: { codigo: string }) {
    if (!cadastro) return;
    setErro("");
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: cadastro.id, code: dados.codigo.trim() });
    if (error) {
      setErro("Código inválido ou expirado. Confira o horário do celular e o app autenticador.");
      return;
    }
    setCadastro(null);
    setAviso("App autenticador cadastrado. Nas próximas entradas o painel vai pedir o código.");
    setEstado("ok");
  }

  async function verificar(dados: { codigo: string }) {
    setErro("");
    try {
      const { data: fatores } = await supabase.auth.mfa.listFactors();
      const fator = fatores?.totp.find((f) => f.status === "verified");
      if (!fator) {
        setEstado("cadastrar");
        return;
      }
      const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: fator.id, code: dados.codigo.trim() });
      if (error) throw error;
      setEstado("ok");
    } catch {
      setErro("Código inválido ou expirado. Confira o app autenticador.");
    }
  }

  if (estado === "ok") return <>{children}</>;

  return (
    <main className="relative isolate flex h-dvh items-center justify-center overflow-hidden bg-emerald-950 px-3 py-3 sm:p-6">
      <span aria-hidden="true" className="pointer-events-none absolute -left-24 top-0 -z-10 size-64 rounded-full bg-emerald-500/20 blur-3xl" />
      {estado === "verificando" ? (
        <Loader2 className="animate-spin text-emerald-300" aria-label="Verificando segurança" />
      ) : estado === "erro" ? (
        <div className="flex w-full max-w-[24rem] flex-col gap-3 rounded-2xl border border-black/5 bg-white p-5 text-center shadow-pop sm:rounded-3xl sm:p-7">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-mint text-leaf">
            <ShieldCheck size={22} aria-hidden="true" />
          </span>
          <h1 className="text-lg font-black text-ink">Não foi possível verificar</h1>
          <p className="text-sm leading-relaxed text-zinc-800">{erro}</p>
          <Button type="button" larguraTotal onClick={() => void checar()}>Tentar de novo</Button>
          <button type="button" onClick={onSair} className="mx-auto inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-brand hover:underline">
            <LogOut size={15} aria-hidden="true" /> Sair e voltar
          </button>
        </div>
      ) : estado === "cadastrar" ? (
        <div className="flex w-full max-w-[28rem] flex-col gap-3 overflow-y-auto rounded-2xl border border-black/5 bg-white p-4 text-left shadow-pop sm:gap-4 sm:rounded-3xl sm:p-7">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-mint text-leaf">
            <Smartphone size={22} aria-hidden="true" />
          </span>
          <div className="text-center">
            <h1 className="text-lg font-black leading-tight tracking-tight text-ink sm:text-[1.3rem]">Ative o app autenticador</h1>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-800">
              Para entrar no painel, as contas de administrador precisam da verificação em duas etapas.
              Cadastre um app (Google Authenticator, Authy ou Microsoft Authenticator) uma vez. Depois, a cada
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
                autoFocus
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
              <Button type="submit" larguraTotal disabled={codigo.length !== 6 || isSubmitting} carregando={isSubmitting}>
                Confirmar e entrar no painel
              </Button>
            </form>
          ) : (
            <>
              {erro && <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-sm font-medium text-danger">{erro}</p>}
              <Button type="button" larguraTotal onClick={() => void iniciarCadastro()} carregando={ocupado} disabled={ocupado}>
                Começar o cadastro
              </Button>
            </>
          )}
          <button type="button" onClick={onSair} className="mx-auto inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-brand hover:underline">
            <LogOut size={15} aria-hidden="true" /> Sair e voltar
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit(verificar)} noValidate
          className="flex w-full max-w-[24rem] flex-col gap-2.5 rounded-2xl border border-black/5 bg-white p-4 text-center shadow-pop sm:gap-3.5 sm:rounded-3xl sm:p-7"
        >
          <span className="mx-auto grid size-10 place-items-center rounded-xl bg-brand-mint text-leaf sm:size-12 sm:rounded-2xl">
            <ShieldCheck size={22} aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-lg font-black leading-tight tracking-tight text-ink sm:text-[1.3rem]">Verificação em duas etapas</h1>
            <p className="mt-1 text-[0.78rem] leading-snug text-zinc-800 sm:text-[0.85rem]">Digite o código de 6 dígitos do seu app autenticador.</p>
          </div>
          {aviso && <p className="rounded-xl bg-brand-mint px-3 py-2 text-sm font-medium text-brand">{aviso}</p>}
          <input
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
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
          <Button type="submit" larguraTotal className="h-10 sm:h-12" disabled={codigo.length !== 6 || isSubmitting} carregando={isSubmitting}>
            Verificar
          </Button>
          <button
            type="button"
            onClick={onSair}
            className="mx-auto inline-flex cursor-pointer items-center gap-1.5 rounded-md text-xs font-semibold text-ink-muted hover:text-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:text-sm"
          >
            <LogOut size={15} aria-hidden="true" /> Sair e voltar
          </button>
        </form>
      )}
    </main>
  );
}
