/**
 * Testes do rastreio da coleta (rótulos, mensagens e etapas).
 */

import { describe, expect, it } from "vitest";
import {
  ETAPAS_RASTREIO,
  MENSAGEM_STATUS,
  ROTULO_STATUS,
  etapaRastreioFeita,
  type StatusColeta,
} from "@/constants/coletaStatus";

describe("rótulos e mensagens do rastreio", () => {
  it("mostra as quatro etapas em português", () => {
    expect(ROTULO_STATUS.enviado).toBe("Solicitada");
    expect(ROTULO_STATUS.recebido).toBe("Confirmada");
    expect(ROTULO_STATUS.a_caminho).toBe("A caminho");
    expect(ROTULO_STATUS.concluido).toBe("Concluída");
    expect(ETAPAS_RASTREIO).toEqual(["enviado", "recebido", "a_caminho", "concluido"]);
  });

  it("tem uma mensagem em português para cada status", () => {
    const todos: StatusColeta[] = ["enviado", "recebido", "agendado", "a_caminho", "concluido", "cancelado"];
    for (const st of todos) {
      expect(MENSAGEM_STATUS[st].length).toBeGreaterThan(10);
    }
  });
});

describe("etapaRastreioFeita", () => {
  it("marca as etapas já percorridas", () => {
    expect(etapaRastreioFeita("enviado", "enviado")).toBe(true);
    expect(etapaRastreioFeita("enviado", "recebido")).toBe(false);
    expect(etapaRastreioFeita("agendado", "recebido")).toBe(true);
    expect(etapaRastreioFeita("agendado", "a_caminho")).toBe(false);
    expect(etapaRastreioFeita("a_caminho", "recebido")).toBe(true);
    expect(etapaRastreioFeita("a_caminho", "a_caminho")).toBe(true);
    expect(etapaRastreioFeita("a_caminho", "concluido")).toBe(false);
    expect(etapaRastreioFeita("concluido", "a_caminho")).toBe(true);
  });

  it("no cancelamento, só a solicitação conta como feita", () => {
    expect(etapaRastreioFeita("cancelado", "enviado")).toBe(true);
    expect(etapaRastreioFeita("cancelado", "recebido")).toBe(false);
  });
});
