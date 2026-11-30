/**
 * Layout de /admin/login — só SEO: fora do Google (noindex, nofollow).
 * O /admin já é bloqueado no robots.txt e fica fora do sitemap.
 * O manifesto da instalação aponta para a rota do painel (não o do site).
 */

import type { Metadata } from "next";
import TrocarManifestPainel from "@/components/pwa/TrocarManifestPainel";
import { metaManifestPainel } from "@/lib/manifestPainel";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return metaManifestPainel("Acesso administrativo");
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TrocarManifestPainel />
      {children}
    </>
  );
}
