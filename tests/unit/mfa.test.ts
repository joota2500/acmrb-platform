/**
 * Testes defensivos do MFA do painel: ordem dos fatores e quando
 * vale tentar o próximo autenticador. Sem chamar o Supabase.
 */

import { describe, expect, it, vi } from "vitest";

// Este arquivo testa só funções puras; o cliente do Supabase não é chamado.
vi.mock("@/lib/supabase", () => ({ supabase: { auth: { mfa: {} } } }));
import {
  deveTentarProximoFator,
  fatoresParaTentar,
  soDigitosDoCodigo,
  totpVerificados,
  type ListaFatores,
} from "@/lib/mfaPainel";

const fator = (
  id: string,
  status: string,
  tipo = "totp",
  created_at?: string,
) => ({ id, status, factor_type: tipo, created_at });

describe("totpVerificados e fatoresParaTentar", () => {
  it("ignora cadastros inacabados e fatores que não são TOTP", () => {
    const lista: ListaFatores = {
      totp: [fator("novo", "verified", "totp", "2026-12-01T10:00:00Z")],
      all: [
        fator("novo", "verified", "totp", "2026-12-01T10:00:00Z"),
        fator("rascunho", "unverified", "totp", "2026-12-02T10:00:00Z"),
        fator("telefone", "verified", "phone", "2026-12-03T10:00:00Z"),
      ],
    };
    expect(totpVerificados(lista).map((f) => f.id)).toEqual(["novo"]);
    expect(fatoresParaTentar(lista).map((f) => f.id)).toEqual(["novo"]);
  });

  it("tenta o autenticador mais recente primeiro quando há mais de um", () => {
    const lista: ListaFatores = {
      totp: [
        fator("antigo", "verified", "totp", "2026-01-01T00:00:00Z"),
        fator("atual", "verified", "totp", "2026-11-30T00:00:00Z"),
      ],
      all: [
        fator("antigo", "verified", "totp", "2026-01-01T00:00:00Z"),
        fator("atual", "verified", "totp", "2026-11-30T00:00:00Z"),
        fator("inacabado", "unverified", "totp", "2026-12-01T00:00:00Z"),
      ],
    };
    expect(totpVerificados(lista).map((f) => f.id)).toEqual(["antigo", "atual"]);
    expect(fatoresParaTentar(lista).map((f) => f.id)).toEqual(["atual", "antigo"]);
  });

  it("devolve lista vazia quando não há fatores", () => {
    expect(fatoresParaTentar(null)).toEqual([]);
    expect(fatoresParaTentar({ totp: [], all: [] })).toEqual([]);
  });
});

describe("deveTentarProximoFator", () => {
  it("continua quando o código não bate ou o fator não existe mais", () => {
    expect(deveTentarProximoFator({ message: "Invalid TOTP code" })).toBe(true);
    expect(deveTentarProximoFator({ code: "verification_failed" })).toBe(true);
    expect(deveTentarProximoFator("Código inválido. Confira o Google Authenticator no iPhone.")).toBe(true);
    expect(deveTentarProximoFator({ message: "mfa_factor_not_found" })).toBe(true);
    expect(deveTentarProximoFator("Este código expirou. Espere o próximo código.")).toBe(true);
  });

  it("não tenta o próximo em erro genérico ou de configuração", () => {
    expect(deveTentarProximoFator("Não foi possível começar o cadastro. Confira se o MFA está ligado no Supabase.")).toBe(false);
    expect(deveTentarProximoFator({ message: "Failed to fetch" })).toBe(false);
    expect(deveTentarProximoFator(null)).toBe(false);
  });
});

describe("soDigitosDoCodigo", () => {
  it("fica só com 6 dígitos, sem espaços", () => {
    expect(soDigitosDoCodigo(" 123 456 ")).toBe("123456");
    expect(soDigitosDoCodigo("12-34-56-78")).toBe("123456");
  });
});
