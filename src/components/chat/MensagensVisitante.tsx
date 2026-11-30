"use client";

/**
 * MensagensVisitante — conversa do visitante com a equipe (/mensagens)
 * ------------------------------------------------------------
 * Cria a conversa na primeira visita (chat_minha_conversa) e mostra o
 * ChatGeral. Deslogado: convite para entrar. Admin: aviso do painel.
 * No celular o chat ocupa quase a tela toda; no tablet/notebook fica
 * um cartão centralizado, com o campo de envio sempre visível embaixo.
 * Visual: Tailwind.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, UserRound } from "lucide-react";
import Spinner from "@/components/ui/Spinner";
import { useAuth } from "@/contexts/AuthContext";
import PedirLogin from "@/components/coletas/PedirLogin";
import ChatGeral from "@/components/chat/ChatGeral";
import { minhaConversa } from "@/services/chatGeral";

const ATALHOS = [
  "Olá, quero tirar uma dúvida.",
  "Como faço para agendar uma coleta?",
  "Quero saber sobre reciclagem na minha rua.",
];

export default function MensagensVisitante() {
  const { user, perfil, loading } = useAuth();
  const [conversaId, setConversaId] = useState<string | null>(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (!user || perfil?.tipo !== "visitante") return;
    minhaConversa()
      .then((id) => (id ? setConversaId(id) : setErro("Não foi possível abrir a conversa.")))
      .catch((e: Error) => setErro(e.message));
  }, [user, perfil?.tipo]);

  if (loading) return <Spinner centralizado />;
  if (!user || !perfil)
    return <PedirLogin titulo="Entre para conversar com a equipe" texto="Com sua conta de visitante você manda mensagens direto para a ACMRB e acompanha as respostas." />;
  if (perfil.tipo !== "visitante")
    return <PedirLogin titulo="Conta de administrador" aviso="As conversas dos visitantes ficam em Painel → Mensagens." />;

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col overflow-hidden bg-white shadow-[0_10px_30px_rgb(33_70_58/0.08)] max-sm:-mx-4 sm:rounded-2xl sm:border sm:border-brand-mint md:max-h-[min(44rem,calc(100dvh-12rem))] lg:max-w-4xl lg:max-h-[min(48rem,calc(100dvh-12rem))]">
      {/* cabeçalho fixo do chat */}
      <div className="flex shrink-0 items-center gap-3 bg-brand px-3 py-2.5 text-white sm:px-4 sm:py-3">
        <span className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-mint text-lg text-brand sm:size-11 sm:text-xl" aria-hidden="true">
          ♻
          <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-brand bg-leaf-bright" title="Equipe disponível em horário comercial" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col leading-tight">
          <strong className="truncate text-[0.95rem] sm:text-base">Equipe ACMRB</strong>
          <span className="inline-flex items-center gap-1 text-[0.7rem] text-brand-mint sm:text-xs">
            <ShieldCheck size={13} aria-hidden="true" /> Respondemos em horário comercial
          </span>
        </div>
        <Link
          href="/minha-conta"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/40 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-white/10 sm:px-3"
        >
          <UserRound size={14} aria-hidden="true" />
          <span className="max-[380px]:hidden">Meus dados</span>
        </Link>
      </div>
      {erro ? (
        <p className="m-0 p-6 text-center text-danger" role="alert">
          {erro}
        </p>
      ) : !conversaId ? (
        <Spinner centralizado />
      ) : (
        <ChatGeral
          conversaId={conversaId}
          usuarioId={user.id}
          lado="visitante"
          nome={perfil.nome ?? "Visitante"}
          className="min-h-0 flex-1 rounded-none border-0"
          alturaLista="min-h-0 flex-1"
          vazio="Nenhuma mensagem ainda. Tire dúvidas, dê sugestões ou fale sobre reciclagem com a equipe da ACMRB."
          atalhos={ATALHOS}
        />
      )}
    </div>
  );
}
