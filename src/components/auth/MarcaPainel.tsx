import Image from "next/image";
import { cn } from "@/utils/cn";

/** Logo ACMRB / Reciclaê (ícone já usado no PWA) + nome, para login e MFA. */
export default function MarcaPainel({ clara = false, compacta = false }: { clara?: boolean; compacta?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5", compacta && "justify-center")}>
      <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-white/40 sm:size-12">
        <Image src="/icons/icon-192.png" alt="" width={48} height={48} className="size-full object-cover" priority />
      </span>
      <span className="leading-tight">
        <span className={cn("block font-black tracking-tight", clara ? "text-white" : "text-ink", compacta ? "text-base" : "text-lg")}>
          Reciclaê
        </span>
        <span className={cn("block text-[0.7rem] font-semibold", clara ? "text-emerald-100" : "text-leaf")}>
          ACMRB · Painel
        </span>
      </span>
    </div>
  );
}
