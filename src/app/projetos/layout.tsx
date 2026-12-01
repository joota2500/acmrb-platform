/**
 * Layout de /projetos — SEO da lista (título, descrição, canonical) e a
 * trilha de navegação (BreadcrumbList): Transparência → Projetos.
 */
import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import { jsonLdMigalhas, metaPagina } from "@/lib/seo";

export const metadata: Metadata = metaPagina({
  titulo: "Projetos e campanhas de educação ambiental",
  descricao:
    "Projetos e campanhas de educação ambiental e reciclagem da ACMRB (Reciclaê) em Baturité – CE.",
  caminho: "/projetos",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd
        dados={jsonLdMigalhas([
          { nome: "Transparência", caminho: "/transparencia" },
          { nome: "Projetos", caminho: "/projetos" },
        ])}
      />
      {children}
    </>
  );
}
