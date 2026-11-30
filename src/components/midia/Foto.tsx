/**
 * Foto — usa next/image quando o endereço é local ou do Storage da ACMRB.
 * Prévia em blob:/data: (foto tirada pelo visitante, QR, etc.) e URLs de
 * outros sites continuam em <img>, para não quebrar upload nem o mapa.
 */

import Image from "next/image";

type Props = {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** preenche o pai (o pai precisa ser position: relative e ter tamanho) */
  fill?: boolean;
  width?: number;
  height?: number;
};

export function urlOtimizavel(src: string): boolean {
  if (!src) return false;
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    const u = new URL(src);
    if (u.protocol !== "https:" && !(u.protocol === "http:" && u.hostname === "localhost")) return false;
    const h = u.hostname;
    return h === "localhost" || h.endsWith(".supabase.co") || h.endsWith(".supabase.in") || h === "supabase.co";
  } catch {
    return false;
  }
}

export default function Foto({ src, alt, className, sizes, priority, fill, width, height }: Props) {
  if (!urlOtimizavel(src)) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className={className} {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })} />;
  }

  if (fill || (width == null && height == null)) {
    return <Image src={src} alt={alt} fill sizes={sizes ?? "100vw"} priority={priority} className={className} />;
  }

  return <Image src={src} alt={alt} width={width} height={height} sizes={sizes} priority={priority} className={className} />;
}
