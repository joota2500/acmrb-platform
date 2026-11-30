/**
 * /selo-parceiro — Selo e Certificado de Parceiro ACMRB (item 14)
 * ------------------------------------------------------------
 * Página em desenvolvimento: explica o selo, mostra uma prévia
 * (só exemplo) e pede para entrar em contato. Sem emissão de
 * certificado de verdade e sem jsPDF, por enquanto.
 */

import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import { jsonLdMigalhas, metaPagina } from "@/lib/seo";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SeloParceiro from "@/components/empresas/SeloParceiro";

export async function generateMetadata(): Promise<Metadata> {
  return metaPagina({
    titulo: "Selo e Certificado de Parceiro ACMRB",
    descricao:
      "O Selo e o Certificado de Parceiro da ACMRB (Reciclaê), em Baturité – CE, estão em desenvolvimento. Serão emitidos pela associação, com vínculo à AMAB. Fale conosco para saber mais.",
    caminho: "/selo-parceiro",
  });
}

export default function SeloParceiroPage() {
  return (
    <>
      <Header />
      <JsonLd dados={jsonLdMigalhas([{ nome: "Selo e certificado", caminho: "/selo-parceiro" }])} />
      <SeloParceiro />
      <Footer />
    </>
  );
}
