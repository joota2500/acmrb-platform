"use client";

/**
 * MinhaConta — dados de contato do visitante (/minha-conta)
 * ------------------------------------------------------------
 * Nome, telefone/WhatsApp, cidade, bairro (opcional) e canal preferido.
 * E-mail aparece só para leitura (não pode ser trocado aqui).
 * Validação com zod (src/services/contaVisitante.ts).
 * Visual: Tailwind + ui (Card, Campo, Input, Button).
 */

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { CheckCircle2, Download, Mail, MessageCircle, Phone, Save, Trash2 } from "lucide-react";
import Card from "@/components/ui/Card";
import Campo from "@/components/ui/Campo";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import { cn } from "@/utils/cn";
import { useAuth } from "@/contexts/AuthContext";
import PedirLogin from "@/components/coletas/PedirLogin";
import { mascaraTelefone } from "@/utils/validacao";
import {
  CANAIS_CONTATO, carregarConta, esquemaConta, salvarConta, telefoneValido, type CanalContato, type ContaVisitante,
} from "@/services/contaVisitante";
import type { DadosConta } from "@/lib/validacoes";
import { avisar, confirmar, pedirSenha } from "@/utils/alertas";
import { chamarApi } from "@/services/apiAdmin";

const ICONE_CANAL = { whatsapp: MessageCircle, ligacao: Phone, email: Mail } as const;

export default function MinhaConta() {
  const { user, perfil, loading, logout } = useAuth();
  const [conta, setConta] = useState<ContaVisitante | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [aviso, setAviso] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);

  const form = useForm<DadosConta>({
    resolver: zodResolver(esquemaConta),
    defaultValues: { nome: "", telefone: "", cidade: "", bairro: "", contato_preferido: "whatsapp" },
  });
  const { register, control, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = form;
  const telefone = watch("telefone");
  const canal = watch("contato_preferido") as CanalContato;

  useEffect(() => {
    if (!user || perfil?.tipo !== "visitante") return;
    carregarConta(user.id)
      .then((c) => {
        setConta(c);
        if (c) {
          reset({
            nome: c.nome ?? "",
            telefone: c.telefone ? mascaraTelefone(c.telefone) : "",
            cidade: c.cidade ?? "",
            bairro: c.bairro ?? "",
            contato_preferido: c.contato_preferido ?? "whatsapp",
          });
        }
      })
      .catch((e: Error) => setAviso({ tipo: "erro", texto: e.message }))
      .finally(() => setCarregando(false));
  }, [user, perfil?.tipo, reset]);

  if (loading) return <Spinner centralizado />;
  if (!user || !perfil) return <PedirLogin titulo="Entre para ver sua conta" texto="Acesse com sua conta de visitante para atualizar seus dados de contato." />;
  if (perfil.tipo !== "visitante")
    return <PedirLogin titulo="Conta de administrador" aviso="Administradores editam o próprio perfil em Painel → Minha conta." />;

  async function salvar(dados: DadosConta) {
    if (!conta) return;
    try {
      await salvarConta(conta.id, dados);
      setAviso({ tipo: "ok", texto: "Dados salvos! A equipe da ACMRB vai usar esse contato quando precisar falar com você." });
      window.dispatchEvent(new Event("acmrb-conta-atualizada"));
    } catch (err) {
      setAviso({ tipo: "erro", texto: (err as Error).message });
    }
  }


  async function baixarMeusDados() {
    try {
      const json = await chamarApi("POST", "/api/conta/dados");
      const blob = new Blob([JSON.stringify(json, null, 2)], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "meus-dados-acmrb.json";
      a.click();
      URL.revokeObjectURL(url);
      void avisar("Arquivo com os seus dados baixado.", "sucesso");
    } catch (e) {
      void avisar((e as Error).message, "erro");
    }
  }

  async function excluirMinhaConta() {
    const ok = await confirmar({
      titulo: "Excluir sua conta?",
      mensagem: "Isso apaga sua conta, os pedidos de coleta e as mensagens ligadas a ela. Esta ação não pode ser desfeita.",
      textoConfirmar: "Continuar",
      perigo: true,
    });
    if (!ok) return;
    const senha = await pedirSenha(
      "Confirme com sua senha",
      "Digite a senha da conta para confirmar a exclusão. Sem a senha, nada é apagado.",
    );
    if (!senha) return;
    try {
      await chamarApi("POST", "/api/conta/excluir", { senha });
      void avisar("Sua conta foi excluída.", "sucesso");
      await logout();
      window.location.href = "/";
    } catch (e) {
      void avisar((e as Error).message, "erro");
    }
  }


  if (carregando) return <Spinner centralizado />;
  if (!conta)
    return (
      <p className="flex items-center gap-1.5 rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
        Não encontramos seu perfil de visitante. Saia e entre novamente para criá-lo.
      </p>
    );

  const telOk = telefoneValido(telefone);

  return (
    <>
    <Card espaco="grande" className="mx-auto max-w-3xl border-brand-mint p-5 sm:p-7">
      <form onSubmit={handleSubmit(salvar)} noValidate className="flex flex-col gap-4.5">
        <h2 className="text-left text-xl font-black text-brand-dark">Seus dados de contato</h2>
        <p className="texto-justo text-sm leading-relaxed text-zinc-600">
          Assim a equipe consegue falar com você sobre coletas, mensagens e avisos.
        </p>

        {aviso && (
          <p
            className={cn(
              "flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-left text-sm",
              aviso.tipo === "ok" ? "bg-brand-soft text-brand-dark" : "bg-danger-soft text-danger",
            )}
            role={aviso.tipo === "erro" ? "alert" : "status"}
          >
            {aviso.tipo === "ok" && <CheckCircle2 size={16} aria-hidden="true" />} {aviso.texto}
          </p>
        )}

        <div className="grid grid-cols-1 gap-x-4 gap-y-3.5 sm:grid-cols-2">
          <Campo rotulo="Nome completo" erro={errors.nome?.message} className="sm:col-span-2">
            <Input autoComplete="name" maxLength={120} invalido={!!errors.nome} {...register("nome")} />
          </Campo>

          <Campo rotulo="Telefone / WhatsApp" erro={errors.telefone?.message} dica={!telOk ? "Com DDD. Ex.: (85) 99999-9999" : undefined}>
            <Input
              inputMode="tel"
              autoComplete="tel"
              placeholder="(85) 99999-9999"
              invalido={!!errors.telefone}
              {...register("telefone", {
                onChange: (e) => {
                  e.target.value = mascaraTelefone(e.target.value);
                },
              })}
            />
          </Campo>

          <Campo rotulo="E-mail" dica="O e-mail de acesso não pode ser alterado aqui.">
            <Input value={conta.email} readOnly aria-readonly="true" className="bg-zinc-100 text-zinc-600" />
          </Campo>

          <Campo rotulo="Cidade" erro={errors.cidade?.message}>
            <Input autoComplete="address-level2" maxLength={80} invalido={!!errors.cidade} {...register("cidade")} />
          </Campo>

          <Campo rotulo="Bairro (opcional)">
            <Input maxLength={80} {...register("bairro")} />
          </Campo>
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-bold text-zinc-700">Como prefere ser contatado?</legend>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(CANAIS_CONTATO) as CanalContato[]).map((c) => {
              const Icone = ICONE_CANAL[c];
              return (
                <label
                  key={c}
                  className={cn(
                    "relative inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] px-4 py-2 text-sm font-bold focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand",
                    canal === c ? "border-brand bg-brand text-white" : "border-brand-mint bg-white text-brand",
                  )}
                >
                  <input type="radio" value={c} checked={canal === c} {...register("contato_preferido")} className="absolute inset-0 cursor-pointer opacity-0" />
                  <Icone size={17} aria-hidden="true" /> {CANAIS_CONTATO[c]}
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <Button type="submit" carregando={isSubmitting} disabled={isSubmitting} className="w-full sm:w-auto">
            {!isSubmitting && <Save size={16} aria-hidden="true" />} Salvar dados
          </Button>
          <Link href="/mensagens" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:underline">
            <MessageCircle size={16} aria-hidden="true" /> Falar com a equipe
          </Link>
        </div>
      </form>
    </Card>

    <Card className="mx-auto mt-6 max-w-3xl p-5 sm:p-7">
      <h2 className="text-lg font-black text-ink">Seus dados (LGPD)</h2>
      <p className="mt-2 text-sm leading-relaxed text-zinc-800">
        Você pode baixar uma cópia do que a ACMRB guarda sobre a sua conta, ou excluir a conta.
        A exclusão apaga também pedidos de coleta e mensagens e não pode ser desfeita. Pedimos a
        senha só para confirmar que é você. O aviso completo está na{" "}
        <Link href="/privacidade" className="font-bold text-brand hover:underline">política de privacidade</Link>.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button type="button" variante="contorno" onClick={() => void baixarMeusDados()}>
          <Download size={16} aria-hidden="true" /> Baixar meus dados
        </Button>
        <Button type="button" variante="perigo" onClick={() => void excluirMinhaConta()}>
          <Trash2 size={16} aria-hidden="true" /> Excluir minha conta
        </Button>
      </div>
    </Card>
    </>
  );
}

