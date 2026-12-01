/**
 * Testes defensivos: cookie do painel, reivindicação aal e geocodificação sem sessão.
 * Sem payloads de ataque e sem segredos reais.
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { cookieSessaoPainelValido, valorCookieSessaoPainel } from "@/lib/cookieSessaoPainel";
import { aalDoAccessToken } from "@/lib/supabaseServidor";
import { GET as getGeocodificar } from "@/app/api/geocodificar/route";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("cookie de sessão do painel", () => {
  it("com HASH_SECRET, não aceita o valor antigo solto", async () => {
    vi.stubEnv("HASH_SECRET", "segredo-falso-apenas-teste");
    expect(await cookieSessaoPainelValido("1")).toBe(false);
    expect(await cookieSessaoPainelValido("qualquer")).toBe(false);
    const valor = await valorCookieSessaoPainel();
    expect(valor.startsWith("v1.")).toBe(true);
    expect(await cookieSessaoPainelValido(valor)).toBe(true);
  });
});

describe("aalDoAccessToken", () => {
  it("lê a reivindicação aal de um token no formato JWT (sem validar assinatura)", () => {
    const corpo = Buffer.from(JSON.stringify({ aal: "aal1", sub: "x" }), "utf8").toString("base64url");
    expect(aalDoAccessToken(`x.${corpo}.y`)).toBe("aal1");
  });

  it("devolve null quando o token não dá para ler", () => {
    expect(aalDoAccessToken("nao-e-jwt")).toBeNull();
    expect(aalDoAccessToken("")).toBeNull();
  });
});

describe("GET /api/geocodificar", () => {
  it("responde 401 quando não há sessão", async () => {
    const res = await getGeocodificar(new Request("http://localhost/api/geocodificar?q=centro"));
    expect(res.status).toBe(401);
  });
});
