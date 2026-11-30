/**
 * Layout do login do ADM DEUS — só SEO: noindex, nofollow, sem cache.
 * Fica fora do sitemap. O endereço NÃO entra no robots.txt de propósito:
 * uma linha "Disallow" mostraria o endereço secreto para qualquer pessoa.
 * O manifesto da instalação aponta para a rota do painel (não o do site).
 */

import type { Metadata } from "next";
import TrocarManifestPainel from "@/components/pwa/TrocarManifestPainel";
import { metaManifestPainel } from "@/lib/manifestPainel";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return metaManifestPainel("Acesso restrito");
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TrocarManifestPainel />
      {children}
    </>
  );
}
