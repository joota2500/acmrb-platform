/**
 * Testes das máscaras e do CPF/CNPJ (src/utils/validacao.ts e apoiadores).
 */

import { describe, expect, it } from "vitest";
import { gerarSlug, mascaraCPF, mascaraTelefone, somenteDigitos, validarCPF } from "@/utils/validacao";
import { cnpjValido, mascaraCnpj } from "@/services/apoiadores";

describe("somenteDigitos", () => {
  it("tira tudo que não é número", () => {
    expect(somenteDigitos("(85) 99999-8888")).toBe("85999998888");
    expect(somenteDigitos(null)).toBe("");
  });
});

describe("mascaraTelefone e mascaraCPF", () => {
  it("formata celular e fixo enquanto a pessoa digita", () => {
    expect(mascaraTelefone("85")).toBe("(85");
    expect(mascaraTelefone("859999")).toBe("(85) 9999");
    expect(mascaraTelefone("8533334444")).toBe("(85) 3333-4444");
    expect(mascaraTelefone("85999998888")).toBe("(85) 99999-8888");
  });

  it("formata o CPF", () => {
    expect(mascaraCPF("39053344705")).toBe("390.533.447-05");
  });
});

describe("validarCPF", () => {
  it("aceita um CPF com dígitos verificadores corretos", () => {
    expect(validarCPF("390.533.447-05")).toBe(true);
    expect(validarCPF("39053344705")).toBe(true);
  });

  it("rejeita repetidos e dígito errado", () => {
    expect(validarCPF("111.111.111-11")).toBe(false);
    expect(validarCPF("390.533.447-00")).toBe(false);
    expect(validarCPF("123")).toBe(false);
  });
});

describe("cnpjValido e mascaraCnpj", () => {
  it("aceita um CNPJ válido e formata a máscara", () => {
    expect(cnpjValido("11.222.333/0001-81")).toBe(true);
    expect(cnpjValido("11222333000181")).toBe(true);
    expect(mascaraCnpj("11222333000181")).toBe("11.222.333/0001-81");
  });

  it("rejeita CNPJ repetido ou incompleto", () => {
    expect(cnpjValido("00.000.000/0000-00")).toBe(false);
    expect(cnpjValido("11222333000180")).toBe(false);
  });
});

describe("gerarSlug", () => {
  it("tira acento e junta com hífen", () => {
    expect(gerarSlug("José da Silva")).toBe("jose-da-silva");
    expect(gerarSlug("  ACMRB Reciclaê  ")).toBe("acmrb-reciclae");
  });
});
