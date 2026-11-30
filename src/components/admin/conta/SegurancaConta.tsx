"use client";

/**
 * Bloco "Segurança" da Minha conta
 * ------------------------------------------------------------
 * - Trocar e-mail (rota do servidor: confere a senha e troca no Auth e
 *   em admins juntos, para não perder o acesso ao painel).
 * - Enviar e-mail de redefinição de senha (com espera entre envios).
 * - Sair de todas as outras sessões.
 * - Verificação em duas etapas: obrigatória nas contas do painel,
 *   sem botão para desligar ou cadastrar outro autenticador aqui
 *   (o cadastro acontece no login, e fica só um fator verificado).
 */

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, LogOut, Mail, MailCheck, ShieldCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { chamarApi, ESPERA_EMAIL_SEG, urlRedefinir } from "@/services/apiAdmin";
import Button from "@/components/ui/Button";
import { esquemaTrocarEmail, type DadosTrocarEmail } from "@/lib/validacoes";
import Captcha, { MSG_CAPTCHA, MSG_CAPTCHA_FALHOU, ehErroCaptcha, useCaptcha } from "@/components/ui/Captcha";
import { totpVerificados } from "@/lib/mfaPainel";

type Mostrar = (tipo: "sucesso" | "erro" | "aviso", mensagem: string) => void;

const campo =
  "w-full h-12 rounded-2xl border border-zinc-200 px-4 bg-white text-base focus:outline-none focus:ring-2 focus:ring-brand/40";
const botao =
  "w-full sm:w-auto h-11 px-5 rounded-2xl font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60";

/** Contagem regressiva simples para o botão de reenvio */
function useEspera() {
  const [resta, setResta] = useState(0);
  useEffect(() => {
    if (resta <= 0) return;
    const t = setTimeout(() => setResta((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resta]);
  return [resta, () => setResta(ESPERA_EMAIL_SEG)] as const;
}

export default function SegurancaConta({ email, mostrar, onEmailTrocado }: {
  email: string;
  mostrar: Mostrar;
  onEmailTrocado: () => void;
}) {
  /* ---------- Trocar e-mail ---------- */
  const emailForm = useForm<DadosTrocarEmail>({
    resolver: zodResolver(esquemaTrocarEmail),
    defaultValues: { novoEmail: "", senhaAtual: "" },
  });

  async function trocarEmail(dados: DadosTrocarEmail) {
    try {
      await chamarApi("POST", "/api/admin/conta/email", { novoEmail: dados.novoEmail, senhaAtual: dados.senhaAtual });
      // Renova o token para ele já carregar o e-mail novo (as regras do banco usam o e-mail)
      await supabase.auth.refreshSession();
      emailForm.reset({ novoEmail: "", senhaAtual: "" });
      mostrar("sucesso", "E-mail alterado. Use o novo e-mail no próximo login.");
      onEmailTrocado();
    } catch (err) {
      mostrar("erro", (err as Error).message);
    }
  }

  /* ---------- E-mail de redefinição ---------- */
  const [resta, iniciarEspera] = useEspera();
  const captcha = useCaptcha(); // o Supabase pede o captcha também para enviar o link
  async function enviarRedefinicao() {
    if (!captcha.pronto) return mostrar("aviso", MSG_CAPTCHA);
    iniciarEspera();
    const captchaToken = captcha.token;
    captcha.resetar();
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: urlRedefinir(), captchaToken });
    if (ehErroCaptcha(error)) mostrar("erro", MSG_CAPTCHA_FALHOU); // o widget já foi resetado acima
    else if (error) mostrar("erro", /rate|limit/i.test(error.message)
      ? "Muitos envios em pouco tempo. Aguarde alguns minutos."
      : "Não foi possível enviar o e-mail.");
    else mostrar("sucesso", `Enviamos um link de redefinição para ${email}.`);
  }

  /* ---------- Outras sessões ---------- */
  const [saindo, setSaindo] = useState(false);
  async function sairOutras() {
    setSaindo(true);
    const { error } = await supabase.auth.signOut({ scope: "others" });
    setSaindo(false);
    if (error) mostrar("erro", "Não foi possível encerrar as outras sessões.");
    else mostrar("sucesso", "As outras sessões foram encerradas (podem levar até 1 hora para expirar por completo).");
  }

  /* ---------- Duas etapas (TOTP): só status, sem ativar/desligar ---------- */
  const [fatorAtivo, setFatorAtivo] = useState(false);
  const [variosFatores, setVariosFatores] = useState(false);

  const carregarFatores = useCallback(async () => {
    const { data } = await supabase.auth.mfa.listFactors();
    const verificados = totpVerificados(data ? { all: data.all ?? [], totp: data.totp ?? [] } : null);
    setFatorAtivo(verificados.length > 0);
    setVariosFatores(verificados.length > 1);
  }, []);

  useEffect(() => {
    void carregarFatores();
  }, [carregarFatores]);

  return (
    <section className="bg-white rounded-3xl border border-black/5 p-5 sm:p-6 space-y-6 lg:col-span-2">
      <h2 className="text-lg font-black text-zinc-900">Segurança</h2>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Trocar e-mail */}
        <form onSubmit={emailForm.handleSubmit(trocarEmail)} className="space-y-3" noValidate>
          <h3 className="font-bold text-zinc-800 flex items-center gap-2"><Mail size={16} aria-hidden="true" /> Trocar e-mail de acesso</h3>
          <input className={campo} type="email" placeholder="novo@email.com"
            aria-label="Novo e-mail" aria-invalid={!!emailForm.formState.errors.novoEmail}
            {...emailForm.register("novoEmail")} />
          {emailForm.formState.errors.novoEmail && <p className="text-xs font-medium text-danger">{emailForm.formState.errors.novoEmail.message}</p>}
          <input className={campo} type="password" placeholder="Senha atual" autoComplete="current-password"
            aria-label="Senha atual" aria-invalid={!!emailForm.formState.errors.senhaAtual}
            {...emailForm.register("senhaAtual")} />
          {emailForm.formState.errors.senhaAtual && <p className="text-xs font-medium text-danger">{emailForm.formState.errors.senhaAtual.message}</p>}
          <Button type="submit" disabled={emailForm.formState.isSubmitting} carregando={emailForm.formState.isSubmitting}>
            Trocar e-mail
          </Button>
        </form>

        {/* Redefinição e sessões */}
        <div className="space-y-4">
          <div>
            <h3 className="font-bold text-zinc-800 flex items-center gap-2"><MailCheck size={16} aria-hidden="true" /> Redefinir por e-mail</h3>
            <p className="text-sm text-zinc-500 mt-1">Envia um link de redefinição de senha para {email}.</p>
            <Captcha controle={captcha} className="mt-2 max-w-sm" />
            <button type="button" onClick={enviarRedefinicao} disabled={resta > 0}
              className={`${botao} mt-2 border border-zinc-200 hover:bg-zinc-50`}>
              {resta > 0 ? `Aguarde ${resta}s` : "Enviar link"}
            </button>
          </div>
          <div>
            <h3 className="font-bold text-zinc-800 flex items-center gap-2"><LogOut size={16} aria-hidden="true" /> Outros dispositivos</h3>
            <p className="text-sm text-zinc-500 mt-1">Encerra o acesso em todos os outros aparelhos; este continua conectado.</p>
            <button type="button" onClick={sairOutras} disabled={saindo}
              className={`${botao} mt-2 border border-zinc-200 hover:bg-zinc-50`}>
              {saindo && <Loader2 size={16} className="animate-spin" />} Sair dos outros dispositivos
            </button>
          </div>
        </div>
      </div>

      {/* Duas etapas */}
      <div className="border-t border-zinc-100 pt-5">
        <h3 className="font-bold text-zinc-800 flex items-center gap-2">
          <ShieldCheck size={16} aria-hidden="true" /> Verificação em duas etapas
          <span className={`ml-1 text-xs px-2 py-0.5 rounded-full ${fatorAtivo ? "bg-emerald-100 text-emerald-700" : "bg-zinc-100 text-zinc-500"}`}>
            {fatorAtivo ? "Obrigatória e ativa" : "Obrigatória"}
          </span>
        </h3>
        <p className="text-sm text-zinc-800 mt-1 text-justify hyphens-auto" lang="pt-BR">
          O app autenticador é obrigatório para entrar no painel (administrador e ADM DEUS).
          Visitantes do site não precisam. Use o Google Authenticator no iPhone (um único app por conta).
        </p>
        <p className="mt-3 rounded-xl bg-brand-mint px-3 py-2 text-sm font-medium text-brand">
          {fatorAtivo
            ? "Obrigatória e ativa. Não é possível desligar nas contas do painel."
            : "Obrigatória. O cadastro do app é feito no login do painel (um único Google Authenticator). Não há botão para desligar."}
        </p>
        {variosFatores && (
          <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-sm font-medium text-amber-900">
            Há mais de um autenticador nesta conta. O login usa o mais antigo. Se o código do iPhone não funcionar,
            use a limpeza em docs/mfa-limpeza.sql e cadastre de novo só um app.
          </p>
        )}
      </div>
    </section>
  );
}
