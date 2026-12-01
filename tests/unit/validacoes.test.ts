/**
 * Testes dos esquemas e funções de src/lib/validacoes.ts
 * (telefone, CEP, idade, e-mail, senha, cadastro, contato e MFA).
 */

import { describe, expect, it } from "vitest";
import {
  calcularIdade,
  cepValido,
  esquemaCadastro,
  esquemaCodigoMfa,
  esquemaContato,
  esquemaCpf,
  esquemaCpfOpcional,
  esquemaEmail,
  esquemaEntrar,
  esquemaNomeCompleto,
  esquemaSenhaForte,
  errosDoZod,
  mascaraCep,
  mensagemZod,
  senhaForteOk,
  telefoneValido,
} from "@/lib/validacoes";

describe("telefoneValido", () => {
  it("aceita celular e fixo com DDD válido", () => {
    expect(telefoneValido("85999998888")).toBe(true);
    expect(telefoneValido("(85) 99999-8888")).toBe(true);
    expect(telefoneValido("8533334444")).toBe(true);
    expect(telefoneValido("(85) 3333-4444")).toBe(true);
  });

  it("rejeita vazio, DDD inválido, celular sem 9 e números repetidos", () => {
    expect(telefoneValido("")).toBe(false);
    expect(telefoneValido(null)).toBe(false);
    expect(telefoneValido("1033334444")).toBe(false);
    expect(telefoneValido("85133334444")).toBe(false);
    expect(telefoneValido("85999999999")).toBe(false);
  });
});

describe("cepValido e mascaraCep", () => {
  it("aceita 8 dígitos com ou sem hífen", () => {
    expect(cepValido("62760000")).toBe(true);
    expect(cepValido("62760-000")).toBe(true);
    expect(cepValido("62760")).toBe(false);
  });

  it("formata o CEP", () => {
    expect(mascaraCep("62760000")).toBe("62760-000");
    expect(mascaraCep("62760")).toBe("62760");
  });
});

describe("calcularIdade", () => {
  it("calcula anos completos e rejeita data inválida", () => {
    expect(calcularIdade("1990-01-15")).toBeGreaterThan(13);
    expect(calcularIdade("nao-e-data")).toBe(-1);
  });
});

describe("esquemaEmail e senha", () => {
  it("normaliza o e-mail e rejeita vazio ou inválido", () => {
    expect(esquemaEmail.parse("  maria.teste@example.com  ")).toBe("maria.teste@example.com");
    expect(esquemaEmail.safeParse("").success).toBe(false);
    expect(esquemaEmail.safeParse("sem-arroba").success).toBe(false);
  });

  it("exige senha forte (8+, maiúscula, minúscula e número)", () => {
    expect(senhaForteOk("Senha123")).toBe(true);
    expect(esquemaSenhaForte.safeParse("curta1A").success).toBe(false);
    expect(esquemaSenhaForte.safeParse("semnumeroA").success).toBe(false);
    expect(esquemaSenhaForte.safeParse("semmaiuscula1").success).toBe(false);
  });
});

describe("esquemaNomeCompleto e CPF", () => {
  it("pede nome e sobrenome", () => {
    expect(esquemaNomeCompleto.safeParse("Maria Silva").success).toBe(true);
    expect(esquemaNomeCompleto.safeParse("Maria").success).toBe(false);
  });

  it("valida CPF e aceita vazio no opcional", () => {
    expect(esquemaCpf.safeParse("390.533.447-05").success).toBe(true);
    expect(esquemaCpf.safeParse("111.111.111-11").success).toBe(false);
    expect(esquemaCpfOpcional.safeParse("").success).toBe(true);
  });
});

describe("esquemaCodigoMfa", () => {
  it("aceita 6 dígitos, mesmo com espaços", () => {
    expect(esquemaCodigoMfa.parse({ codigo: "123456" }).codigo).toBe("123456");
    expect(esquemaCodigoMfa.parse({ codigo: " 123 456 " }).codigo).toBe("123456");
  });

  it("rejeita código curto, letras ou um objeto no lugar do código", () => {
    expect(esquemaCodigoMfa.safeParse({ codigo: "12345" }).success).toBe(false);
    expect(esquemaCodigoMfa.safeParse({ codigo: "12a456" }).success).toBe(false);
    expect(esquemaCodigoMfa.safeParse("123456").success).toBe(false);
  });
});

describe("esquemaContato", () => {
  const ok = {
    nome: "Maria Silva",
    assunto: "Parceria",
    mensagem: "Gostaria de saber mais sobre a associação.",
    canal: "whatsapp" as const,
  };

  it("aceita um formulário completo", () => {
    expect(esquemaContato.parse(ok)).toMatchObject({ nome: "Maria Silva", canal: "whatsapp" });
  });

  it("pede nome, assunto e mensagem mínima", () => {
    expect(esquemaContato.safeParse({ ...ok, nome: "A" }).success).toBe(false);
    expect(esquemaContato.safeParse({ ...ok, assunto: "" }).success).toBe(false);
    expect(esquemaContato.safeParse({ ...ok, mensagem: "curta" }).success).toBe(false);
  });
});

describe("esquemaCadastro e esquemaEntrar", () => {
  const base = {
    nome: "Maria Silva",
    telefone: "(85) 99999-8888",
    cidade: "Baturité",
    nascimento: "1990-01-15",
    email: "maria.teste@example.com",
    senha: "Senha123",
    confirmar: "Senha123",
    aceitePrivacidade: true as const,
  };

  it("aceita um cadastro válido e rejeita senhas diferentes ou sem aceite", () => {
    expect(esquemaCadastro.safeParse(base).success).toBe(true);
    expect(esquemaCadastro.safeParse({ ...base, confirmar: "Outra123" }).success).toBe(false);
    expect(esquemaCadastro.safeParse({ ...base, aceitePrivacidade: false }).success).toBe(false);
  });

  it("pede e-mail e senha no login", () => {
    expect(esquemaEntrar.safeParse({ email: "maria.teste@example.com", senha: "x" }).success).toBe(true);
    expect(esquemaEntrar.safeParse({ email: "", senha: "x" }).success).toBe(false);
  });
});

describe("mensagemZod e errosDoZod", () => {
  it("devolve a primeira mensagem e o mapa por campo", () => {
    const r = esquemaContato.safeParse({ nome: "", assunto: "", mensagem: "", canal: "whatsapp" });
    expect(r.success).toBe(false);
    if (r.success) return;
    expect(mensagemZod(r.error)).toMatch(/nome|assunto|mensagem/i);
    const mapa = errosDoZod(r.error);
    expect(mapa.nome).toBeTruthy();
  });
});
