import Link from "next/link";
import { CalendarDays, Target } from "lucide-react";
import { cn } from "@/utils/cn";
import {
  ROTULO_SITUACAO,
  periodoProjeto,
  situacaoCampanha,
  type Projeto,
} from "@/types/projetos";

const COR_SITUACAO = {
  em_breve: "bg-warning-soft text-warning",
  em_andamento: "bg-brand-mint text-leaf",
  encerrado: "bg-surface-alt text-ink-soft",
} as const;

/**
 * Card de um projeto publicado (lista de /projetos).
 * Imagem, título, descrição, situação/meta e data.
 */
export default function ProjetoCard({ projeto }: { projeto: Projeto }) {
  const situacao = situacaoCampanha(projeto);
  const periodo = periodoProjeto(projeto);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-black/5 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Link href={`/projetos/${projeto.slug}`} className="flex h-full flex-col text-ink no-underline">
        <div className="relative aspect-16/10 overflow-hidden bg-brand-mint">
          {projeto.imagem_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={projeto.imagem_url}
              alt=""
              className="size-full object-cover"
            />
          ) : (
            <div className="grid size-full place-items-center text-brand/40" aria-hidden="true">
              <Target size={42} />
            </div>
          )}
          <span className={cn("absolute top-3 left-3 rounded-full px-2.5 py-1 text-[0.72rem] font-extrabold", COR_SITUACAO[situacao])}>
            {ROTULO_SITUACAO[situacao]}
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-2 p-5">
          <h2 className="text-lg font-black leading-snug text-ink">{projeto.titulo}</h2>
          <p className="line-clamp-3 flex-1 text-sm leading-6 text-ink-soft">{projeto.descricao}</p>
          {projeto.meta && (
            <p className="flex items-start gap-1.5 text-sm font-semibold text-brand">
              <Target size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>{projeto.meta}</span>
            </p>
          )}
          {periodo && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <CalendarDays size={14} aria-hidden="true" />
              {periodo}
            </p>
          )}
        </div>
      </Link>
    </article>
  );
}
