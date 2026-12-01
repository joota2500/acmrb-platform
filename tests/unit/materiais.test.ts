/**
 * Testes da preparação do catálogo de materiais (sem banco).
 */

import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/materiais/route";
import { listarMateriais, MENSAGEM_PREPARACAO_MATERIAIS, respostaCatalogoMateriais } from "@/lib/materiais";

describe("camada de acesso aos materiais", () => {
  it("devolve lista vazia enquanto o catálogo não está ligado", async () => {
    await expect(listarMateriais()).resolves.toEqual([]);
  });

  it("explica, em português, que é só preparação", async () => {
    const r = await respostaCatalogoMateriais();
    expect(r.status).toBe("preparacao");
    expect(r.materiais).toEqual([]);
    expect(r.mensagem).toBe(MENSAGEM_PREPARACAO_MATERIAIS);
  });
});

describe("GET /api/materiais", () => {
  it("responde 200 com a lista vazia (não é 501)", async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    const corpo = await res.json();
    expect(corpo.materiais).toEqual([]);
    expect(corpo.status).toBe("preparacao");
    expect(corpo.mensagem).toMatch(/sdg-apoio-operacional/);
  });
});
