/**
 * Testes de helpers puros: URL do site, rotas secretas (só com valores
 * inventados), manifesto e itens do menu.
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { siteUrl } from "@/lib/siteUrl";
import { rotaSecreta } from "@/constants/rotasAcesso";
import { hrefReal, linkAtivo } from "@/constants/navegacao";
import { normalizarCaminho, origemDaRequisicao } from "@/lib/manifestoPainelResposta";

describe("siteUrl", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("usa NEXT_PUBLIC_SITE_URL sem a barra final", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://exemplo.org/");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
    vi.stubEnv("VERCEL_URL", "");
    expect(siteUrl()).toBe("https://exemplo.org");
  });

  it("cai no localhost quando não há endereço configurado", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
    vi.stubEnv("VERCEL_URL", "");
    expect(siteUrl()).toBe("http://localhost:3000");
  });
});

describe("rotaSecreta", () => {
  it("aceita um caminho inventado no formato certo e rejeita vazio ou curto", () => {
    expect(rotaSecreta("login-teste-ci99")).toBe("/login-teste-ci99");
    expect(rotaSecreta("/login-teste-ci99/")).toBe("/login-teste-ci99");
    expect(rotaSecreta("abc")).toBeNull();
    expect(rotaSecreta("")).toBeNull();
    expect(rotaSecreta(undefined)).toBeNull();
  });
});

describe("normalizarCaminho e origemDaRequisicao", () => {
  it("normaliza o caminho do manifesto e rejeita valor estranho", () => {
    expect(normalizarCaminho("/login-teste-ci99")).toBe("/login-teste-ci99");
    expect(normalizarCaminho("login-teste-ci99")).toBe("/login-teste-ci99");
    expect(normalizarCaminho("/../etc")).toBeNull();
    expect(normalizarCaminho("/curto")).toBeNull();
  });

  it("aceita o host encaminhado só quando ele é um host conhecido", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://site.exemplo");
    vi.stubEnv("VERCEL_URL", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
    const ok = new Request("https://interno.exemplo/x", {
      headers: { host: "interno.exemplo", "x-forwarded-host": "site.exemplo", "x-forwarded-proto": "https" },
    });
    expect(origemDaRequisicao(ok)).toBe("https://site.exemplo");
    vi.unstubAllEnvs();
  });

  it("ignora um host encaminhado que não pertence ao site", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://site.exemplo");
    vi.stubEnv("VERCEL_URL", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
    const req = new Request("https://site.exemplo/x", {
      headers: { host: "site.exemplo", "x-forwarded-host": "site-falso.exemplo", "x-forwarded-proto": "https" },
    });
    expect(origemDaRequisicao(req)).toBe("https://site.exemplo");
    vi.unstubAllEnvs();
  });
});

describe("hrefReal e linkAtivo", () => {
  it("transforma âncora em caminho da home", () => {
    expect(hrefReal("#contato")).toBe("/#contato");
    expect(hrefReal("/quem-somos")).toBe("/quem-somos");
  });

  it("marca o item ativo só na página certa", () => {
    expect(linkAtivo("/", "/")).toBe(true);
    expect(linkAtivo("/", "/quem-somos")).toBe(false);
    expect(linkAtivo("/noticias", "/noticias/abc")).toBe(true);
    expect(linkAtivo("#contato", "/")).toBe(false);
  });
});
