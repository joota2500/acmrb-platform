/**
 * Testes dos projetos: validação do formulário e datas/situação.
 */

import { describe, expect, it } from "vitest";
import { esquemaProjeto } from "@/lib/validacoes";
import { dataProjetoBR, periodoProjeto, situacaoCampanha } from "@/types/projetos";

const valido = {
  titulo: "Campanha de coleta no Sertão",
  slug: "campanha-coleta-sertao",
  descricao: "Mutirão de educação ambiental com as escolas da região.",
  conteudo: "",
  meta: "1 tonelada de recicláveis",
  status: "publicado" as const,
  data_inicio: "2026-03-01",
  data_fim: "2026-06-30",
  imagem_url: "",
};

describe("esquemaProjeto", () => {
  it("aceita um projeto completo e válido", () => {
    const r = esquemaProjeto.safeParse(valido);
    expect(r.success).toBe(true);
  });

  it("pede título e descrição com tamanho mínimo", () => {
    expect(esquemaProjeto.safeParse({ ...valido, titulo: "Oi" }).success).toBe(false);
    expect(esquemaProjeto.safeParse({ ...valido, descricao: "curta" }).success).toBe(false);
  });

  it("rejeita slug com espaços ou maiúsculas", () => {
    expect(esquemaProjeto.safeParse({ ...valido, slug: "Campanha Coleta" }).success).toBe(false);
  });

  it("não deixa a data final vir antes da data de início", () => {
    const r = esquemaProjeto.safeParse({ ...valido, data_inicio: "2026-06-01", data_fim: "2026-01-01" });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(r.error.issues[0]?.path).toContain("data_fim");
    }
  });

  it("aceita rascunho sem datas", () => {
    const r = esquemaProjeto.safeParse({
      ...valido,
      status: "rascunho",
      data_inicio: "",
      data_fim: "",
    });
    expect(r.success).toBe(true);
  });
});

describe("datas e situação da campanha", () => {
  it("formata AAAA-MM-DD em português, sem virar o dia por fuso", () => {
    expect(dataProjetoBR("2026-03-01")).toBe("01/03/2026");
    expect(periodoProjeto({ data_inicio: "2026-03-01", data_fim: "2026-06-30" })).toBe("01/03/2026 a 30/06/2026");
  });

  it("classifica em breve, em andamento e encerrado", () => {
    const hoje = new Date(2026, 3, 15); // 15/04/2026 no calendário local
    expect(situacaoCampanha({ data_inicio: "2026-05-01", data_fim: "2026-06-30" }, hoje)).toBe("em_breve");
    expect(situacaoCampanha({ data_inicio: "2026-03-01", data_fim: "2026-06-30" }, hoje)).toBe("em_andamento");
    expect(situacaoCampanha({ data_inicio: "2026-01-01", data_fim: "2026-03-01" }, hoje)).toBe("encerrado");
    expect(situacaoCampanha({ data_inicio: null, data_fim: null }, hoje)).toBe("em_andamento");
  });
});
