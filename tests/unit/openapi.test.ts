/**
 * A especificação da API não pode vazar rotas do painel, cron,
 * PWA interno nem nomes de segredos.
 */

import { describe, expect, it } from "vitest";
import { caminhosDocumentados, documentoOpenApi } from "@/lib/openapi";

const doc = documentoOpenApi("https://exemplo.test");
const texto = JSON.stringify(doc);

describe("documento OpenAPI", () => {
  it("describe as rotas públicas e de conta do visitante", () => {
    const caminhos = caminhosDocumentados(doc);
    expect(caminhos).toContain("/api/cnpj/{cnpj}");
    expect(caminhos).toContain("/api/geocodificar");
    expect(caminhos).toContain("/api/materiais");
    expect(caminhos).toContain("/api/conta/dados");
    expect(caminhos).toContain("/api/conta/excluir");
    expect(caminhos).toContain("/api/seguranca/limite");
    expect(caminhos).toContain("/api/seguranca/login");
  });

  it("usa o endereço base informado, sem inventar um domínio secreto", () => {
    expect(doc.servers[0]?.url).toBe("https://exemplo.test");
  });

  it("documenta respostas 200, 400, 401, 403 e 429 onde elas existem", () => {
    const conta = doc.paths["/api/conta/dados"]?.post?.respostas ?? {};
    expect(conta["200"]).toBeTruthy();
    expect(conta["401"]).toBeTruthy();
    expect(conta["403"]).toBeTruthy();
    expect(conta["429"]).toBeTruthy();
    const cnpj = doc.paths["/api/cnpj/{cnpj}"]?.get?.respostas ?? {};
    expect(cnpj["400"]).toBeTruthy();
    expect(cnpj["429"]).toBeTruthy();
  });

  it("não descreve rotas internas do painel, cron ou PWA, nem nomes de segredo", () => {
    expect(texto).not.toMatch(/\/api\/admin/);
    expect(texto).not.toMatch(/\/api\/cron/);
    expect(texto).not.toMatch(/\/api\/pwa/);
    expect(texto.toLowerCase()).not.toMatch(/service_role/);
    expect(texto).not.toMatch(/CRON_SECRET/);
    expect(texto).not.toMatch(/HASH_SECRET/);
    expect(texto).not.toMatch(/ROTA_SECRETA/);
    expect(texto).not.toMatch(/SUPABASE_SERVICE_ROLE/);
  });
});
