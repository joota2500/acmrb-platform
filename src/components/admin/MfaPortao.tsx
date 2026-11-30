"use client";

/**
 * Portão de verificação em duas etapas (TOTP) do painel
 * ------------------------------------------------------------
 * Se o admin ativou o app autenticador em "Minha conta", a sessão
 * precisa estar em nível aal2. Logo após o login com senha ela está
 * em aal1: mostramos esta tela pedindo o código de 6 dígitos.
 * Quem não ativou passa direto.
 */

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, LogOut, ShieldCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";
import Button from "@/components/ui/Button";
import { cn } from "@/utils/cn";
import { esquemaCodigoMfa } from "@/lib/validacoes";

export default function MfaPortao({ children, onSair }: { children: React.ReactNode; onSair: () => void }) {
  const [estado, setEstado] = useState<"verificando" | "pedir" | "ok">("verificando");
  const [erro, setErro] = useState("");
  const form = useForm({
    resolver: zodResolver(esquemaCodigoMfa),
    defaultValues: { codigo: "" },
  });
  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = form;
  const codigo = watch("codigo");

  const checar = useCallback(async () => {
    const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    // Erro aqui não deve trancar o painel: segue sem exigir
    if (error || !data) return setEstado("ok");
    setEstado(data.nextLevel === "aal2" && data.currentLevel !== "aal2" ? "pedir" : "ok");
  }, []);

  useEffect(() => {
    checar();
  }, [checar]);

  async function verificar(dados: { codigo: string }) {
    setErro("");
    try {
      const { data: fatores } = await supabase.auth.mfa.listFactors();
      const fator = fatores?.totp.find((f) => f.status === "verified");
      if (!fator) return setEstado("ok");
      const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: fator.id, code: dados.codigo.trim() });
      if (error) throw error;
      setEstado("ok");
    } catch {
      setErro("Código inválido ou expirado. Confira o app autenticador.");
    }
  }

  if (estado === "ok") return <>{children}</>;

  // mesmo fundo escuro do login do painel; cartão compacto que cabe sem rolagem
  return (
    <main className="relative isolate flex h-dvh items-center justify-center overflow-hidden bg-emerald-950 px-3 py-3 sm:p-6">
      <span aria-hidden="true" className="pointer-events-none absolute -left-24 top-0 -z-10 size-64 rounded-full bg-emerald-500/20 blur-3xl" />
      {estado === "verificando" ? (
        <Loader2 className="animate-spin text-emerald-300" aria-label="Verificando segurança" />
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
            <p className="mt-1 text-[0.78rem] leading-snug text-ink-soft sm:text-[0.85rem]">Digite o código de 6 dígitos do seu app autenticador.</p>
          </div>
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
          {errors.codigo && (
            <p role="alert" className="text-xs font-medium text-danger">{errors.codigo.message}</p>
          )}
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
