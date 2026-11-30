"use client";

/**
 * InstalarApp — convite discreto para colocar o site na tela inicial.
 * O botão só aparece quando o Chrome dispara beforeinstallprompt.
 * No iPhone (Safari não tem esse evento) mostramos um aviso curto,
 * que a pessoa pode fechar. Não impede o uso do site.
 */

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, Share, X } from "lucide-react";

const CHAVE_IOS = "acmrb-dica-instalar-ios";

type PromptInstalacao = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function ehIos() {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function jaInstalado() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(display-mode: standalone)").matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
}

function esconderConvite(pathname: string) {
  return (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/acesso-interno-deus") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/redefinir-senha") ||
    pathname.startsWith("/acesso-bloqueado") ||
    pathname.startsWith("/offline") ||
    pathname.startsWith("/minha-conta") ||
    pathname.startsWith("/minhas-coletas") ||
    pathname.startsWith("/mensagens")
  );
}

/** No login do painel o convite customizado some, mas o menu do Chrome
 * precisa continuar podendo instalar (com o manifesto do painel). */
function naoInterceptarPrompt(pathname: string) {
  return pathname.startsWith("/acesso-interno-deus") || pathname.startsWith("/admin/login");
}

export default function InstalarApp() {
  const pathname = usePathname() ?? "/";
  const [pronto, setPronto] = useState(false);
  const [promptEvento, setPromptEvento] = useState<PromptInstalacao | null>(null);
  const [dicaIos, setDicaIos] = useState(false);

  useEffect(() => {
    setPronto(true);
    if (jaInstalado()) return;
    if (naoInterceptarPrompt(pathname)) return;

    const aoPedir = (evento: Event) => {
      evento.preventDefault();
      setPromptEvento(evento as PromptInstalacao);
    };
    window.addEventListener("beforeinstallprompt", aoPedir);

    try {
      const jaFechou = localStorage.getItem(CHAVE_IOS) === "1";
      if (ehIos() && !jaFechou) setDicaIos(true);
    } catch {
      if (ehIos()) setDicaIos(true);
    }

    return () => window.removeEventListener("beforeinstallprompt", aoPedir);
  }, [pathname]);

  if (!pronto || esconderConvite(pathname) || jaInstalado()) return null;

  const instalar = async () => {
    if (!promptEvento) return;
    await promptEvento.prompt();
    try {
      await promptEvento.userChoice;
    } catch {
      /* a pessoa fechou o diálogo */
    }
    setPromptEvento(null);
  };

  const fecharDica = () => {
    setDicaIos(false);
    try {
      localStorage.setItem(CHAVE_IOS, "1");
    } catch {
      /* armazenamento indisponível */
    }
  };

  if (!promptEvento && !dicaIos) return null;

  return (
    <div className="pointer-events-none fixed bottom-5 left-4 z-40 flex max-w-[min(20rem,calc(100vw-5.5rem))] flex-col gap-2 sm:bottom-6 sm:left-5">
      {promptEvento && (
        <button
          type="button"
          onClick={() => void instalar()}
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-black/5 bg-white px-3.5 py-2 text-sm font-bold text-brand shadow-card hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <Download size={16} aria-hidden="true" />
          Instalar app
        </button>
      )}
      {dicaIos && !promptEvento && (
        <div className="pointer-events-auto rounded-2xl border border-black/5 bg-white p-3 text-left text-sm leading-snug text-zinc-800 shadow-card">
          <div className="flex items-start gap-2">
            <Share size={16} className="mt-0.5 shrink-0 text-brand" aria-hidden="true" />
            <p className="min-w-0">
              No iPhone, toque em <strong className="font-extrabold text-ink">Compartilhar</strong> e depois em{" "}
              <strong className="font-extrabold text-ink">Adicionar à Tela de Início</strong>.
            </p>
            <button
              type="button"
              onClick={fecharDica}
              className="grid size-7 shrink-0 place-items-center rounded-full text-zinc-500 hover:bg-zinc-100"
              aria-label="Fechar dica"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
