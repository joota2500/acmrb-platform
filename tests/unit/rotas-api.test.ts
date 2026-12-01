/**
 * Testes leves de rotas /api (status 400, 401, 403 e 429).
 * O banco e as chaves reais não entram aqui: as dependências
 * externas são simuladas com vi.mock.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

const limitarRota = vi.fn();
const excedeuLimite = vi.fn();
const consultarCnpj = vi.fn();
const autorizar = vi.fn();

vi.mock("@/lib/segurancaServidor", () => ({
  limitarRota: (...args: unknown[]) => limitarRota(...args),
}));

vi.mock("@/utils/geocodificacao", () => ({
  excedeuLimite: (...args: unknown[]) => excedeuLimite(...args),
  consultarCnpj: (...args: unknown[]) => consultarCnpj(...args),
}));

vi.mock("@/lib/supabaseServidor", () => ({
  autorizar: (...args: unknown[]) => autorizar(...args),
}));

import { GET as getCnpj } from "@/app/api/cnpj/[cnpj]/route";
import { POST as postVerificar } from "@/app/api/admin/verificar/route";
import { NextResponse } from "next/server";

describe("GET /api/cnpj/:cnpj", () => {
  beforeEach(() => {
    limitarRota.mockReset();
    excedeuLimite.mockReset();
    consultarCnpj.mockReset();
    limitarRota.mockResolvedValue(null);
    excedeuLimite.mockReturnValue(false);
  });

  it("responde 400 quando o CNPJ é inválido", async () => {
    const res = await getCnpj(new Request("http://localhost/api/cnpj/123"), {
      params: Promise.resolve({ cnpj: "123" }),
    });
    expect(res.status).toBe(400);
    const corpo = await res.json();
    expect(corpo.erro).toMatch(/CNPJ inválido/i);
  });

  it("responde 429 quando o limite da rota trava", async () => {
    limitarRota.mockResolvedValueOnce(
      NextResponse.json({ erro: "Muitas tentativas. Aguarde alguns segundos." }, { status: 429 }),
    );
    const res = await getCnpj(new Request("http://localhost/api/cnpj/11222333000181"), {
      params: Promise.resolve({ cnpj: "11222333000181" }),
    });
    expect(res.status).toBe(429);
  });

  it("responde 429 quando o limite em memória estoura", async () => {
    excedeuLimite.mockReturnValueOnce(true);
    const res = await getCnpj(new Request("http://localhost/api/cnpj/11222333000181"), {
      params: Promise.resolve({ cnpj: "11222333000181" }),
    });
    expect(res.status).toBe(429);
  });
});

describe("POST /api/admin/verificar", () => {
  beforeEach(() => {
    autorizar.mockReset();
  });

  it("responde 401 quando a sessão não existe", async () => {
    autorizar.mockResolvedValueOnce({
      resposta: NextResponse.json({ erro: "Sessão ausente. Entre novamente." }, { status: 401 }),
    });
    const res = await postVerificar(
      new Request("http://localhost/api/admin/verificar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exigir: "admin" }),
      }),
    );
    expect(res.status).toBe(401);
  });

  it("responde 403 quando a conta não é de administrador", async () => {
    autorizar.mockResolvedValueOnce({
      resposta: NextResponse.json({ erro: "Acesso permitido apenas para administradores ativos." }, { status: 403 }),
    });
    const res = await postVerificar(
      new Request("http://localhost/api/admin/verificar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exigir: "admin" }),
      }),
    );
    expect(res.status).toBe(403);
  });
});
