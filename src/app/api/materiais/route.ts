/**
 * GET /api/materiais — stub do catálogo de materiais
 * ------------------------------------------------------------
 * Responde 200 com uma lista vazia e um aviso de preparação.
 * Não é erro (não usamos 501) para um cliente futuro não tratar
 * a rota como falha. Quando os bancos forem unificados, esta
 * rota passa a ler o catálogo do projeto sdg-apoio-operacional
 * pela camada em src/lib/materiais.ts. Não há tabela aqui.
 */

import { NextResponse } from "next/server";
import { respostaCatalogoMateriais } from "@/lib/materiais";

export async function GET() {
  const corpo = await respostaCatalogoMateriais();
  return NextResponse.json(corpo, { status: 200 });
}
