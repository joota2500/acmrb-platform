"use client";

/**
 * NavDropdown — item do menu desktop com submenu
 * ------------------------------------------------------------
 * Abre ao passar o mouse e também pelo teclado: Enter/Espaço/↓ no
 * botão abrem; Esc fecha e devolve o foco; sair do foco fecha.
 * Cada opção mostra ícone, título e uma linha de descrição. A página
 * atual fica destacada (aria-current) e o título do grupo também.
 * Visual: Tailwind.
 */

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { cn } from "@/utils/cn";
import { LINK_NAV, LINK_NAV_ATIVO } from "@/components/layout/classesMenu";
import { hrefReal, linkAtivo, type NavItem } from "@/constants/navegacao";
import { usePathname } from "next/navigation";

interface Props {
  item: NavItem;
  /** Navegação do Header; retorna true quando tratou o clique */
  onNavigate: (href: string) => boolean;
  /** alguma página deste grupo é a página atual */
  ativo?: boolean;
}

export default function NavDropdown({
  item,
  onNavigate,
  ativo = false,
}: Props) {
  const pathname = usePathname();
  const [aberto, setAberto] = useState(false);
  const raizRef = useRef<HTMLDivElement>(null);
  const botaoRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Aberto por clique: não fecha só porque o ponteiro saiu (hover continua
  // fechando sozinho). Fecha com Esc, clique fora ou segundo clique no botão.
  const fixo = useRef(false);
  const idMenu = useId();

  const fechar = () => {
    fixo.current = false;
    setAberto(false);
  };

  // Fecha ao clicar fora
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => {
      if (!raizRef.current?.contains(e.target as Node)) fechar();
    };
    document.addEventListener("mousedown", fora);
    return () => document.removeEventListener("mousedown", fora);
  }, [aberto]);

  const entrar = () => {
    if (timer.current) clearTimeout(timer.current);
    setAberto(true);
  };
  // pequeno atraso evita fechar ao atravessar o espaço até o painel
  const sair = () => {
    if (fixo.current) return;
    timer.current = setTimeout(() => setAberto(false), 140);
  };

  const focarItem = (indice: number) => {
    const links = raizRef.current?.querySelectorAll<HTMLAnchorElement>("ul a");
    links?.[indice]?.focus();
  };

  return (
    <div
      ref={raizRef}
      className="relative inline-flex"
      onMouseEnter={entrar}
      onMouseLeave={sair}
      onBlur={(e) => {
        if (!raizRef.current?.contains(e.relatedTarget as Node))
          fechar();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && aberto) {
          fechar();
          botaoRef.current?.focus();
        }
      }}
    >
      <button
        ref={botaoRef}
        type="button"
        className={cn(
          LINK_NAV,
          ativo && LINK_NAV_ATIVO,
          "cursor-pointer gap-1 border-0 bg-transparent p-0 font-[inherit]",
        )}
        aria-haspopup="true"
        aria-expanded={aberto}
        aria-controls={idMenu}
        onClick={() => {
          // Segundo clique (já fixo) fecha. O primeiro abre e "prende"
          // para o mouse sair sem fechar — o Cypress também depende disso.
          if (aberto && fixo.current) {
            fechar();
            return;
          }
          fixo.current = true;
          setAberto(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setAberto(true);
            setTimeout(() => focarItem(0), 0);
          }
        }}
      >
        {item.name}
        <ChevronDown
          size={15}
          className={cn(
            "shrink-0 opacity-80 transition-transform duration-200 motion-reduce:transition-none",
            aberto && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {/* Painel: fica centralizado sob o título, com uma setinha apontando para ele */}
      <div
        className={cn(
          "absolute left-1/2 top-full z-60 w-80 -translate-x-1/2 pt-3",
          "transition-[opacity,transform,visibility] duration-200 motion-reduce:transition-none",
          aberto
            ? "visible translate-y-0 opacity-100"
            : "invisible translate-y-1.5 opacity-0",
        )}
      >
        <div className="relative rounded-2xl border border-emerald-200/20 bg-emerald-900 p-2 shadow-[0_18px_40px_rgb(0_0_0/0.32)]">
          <span
            className="absolute -top-1.5 left-1/2 size-3 -translate-x-1/2 rotate-45 rounded-tl-[3px] border-l border-t border-emerald-200/20 bg-emerald-900"
            aria-hidden="true"
          />
          {item.descricao && (
            <p className="relative m-0 px-3 pb-1.5 pt-2 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-emerald-200">
              {item.descricao}
            </p>
          )}
          <ul id={idMenu} className="relative m-0 list-none p-0" role="list">
            {item.children?.map((f, i) => {
              const Icone = f.icone;
              const atual = linkAtivo(f.href, pathname);
              return (
                <li key={f.id}>
                  <Link
                    href={hrefReal(f.href)}
                    aria-current={atual ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 no-underline transition-colors hover:bg-emerald-500/20 focus-visible:bg-emerald-500/20 focus-visible:outline-none",
                      atual && "bg-emerald-500/15",
                    )}
                    tabIndex={aberto ? 0 : -1}
                    onClick={(e) => {
                      fechar();
                      if (onNavigate(f.href)) e.preventDefault();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown") {
                        e.preventDefault();
                        focarItem(i + 1);
                      }
                      if (e.key === "ArrowUp") {
                        e.preventDefault();
                        if (i === 0) botaoRef.current?.focus();
                        else focarItem(i - 1);
                      }
                    }}
                  >
                    {Icone && (
                      <span
                        className="grid size-10 flex-none place-items-center rounded-xl bg-emerald-500/20 text-emerald-300"
                        aria-hidden="true"
                      >
                        <Icone size={18} />
                      </span>
                    )}
                    <span className="flex min-w-0 flex-col">
                      <span
                        className={cn(
                          "text-[0.92rem] font-semibold",
                          atual ? "text-emerald-200" : "text-emerald-50",
                        )}
                      >
                        {f.name}
                      </span>
                      {f.descricao && (
                        <span className="mt-0.5 text-xs leading-snug text-emerald-100">
                          {f.descricao}
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
