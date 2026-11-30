/**
 * Layout de /admin — fora do Google (noindex) e com o manifesto do painel
 * (não o do site público), para o PWA continuar em tela cheia após o login.
 */

import type { Metadata } from "next";
import { metaManifestPainel } from "@/lib/manifestPainel";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return metaManifestPainel("Painel ACMRB");
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
