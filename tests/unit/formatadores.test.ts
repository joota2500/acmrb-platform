/**
 * Testes dos formatadores de número, peso, moeda e prazos.
 */

import { describe, expect, it } from "vitest";
import { formatarNumero, formatarPeso } from "@/utils/formatadores";
import { fmtMoeda, fmtNum, fmtPeso } from "@/utils/formatosTransparencia";
import { calcularAte } from "@/utils/prazo";

describe("formatarPeso e formatarNumero", () => {
  it("mostra kg abaixo de 1 t e toneladas a partir de 1000 kg", () => {
    expect(formatarPeso(850)).toBe("850 kg");
    expect(formatarPeso(1500)).toMatch(/1,5\s*t/);
    expect(formatarPeso(12000)).toMatch(/12\s*t/);
  });

  it("usa o separador brasileiro", () => {
    expect(formatarNumero(1250)).toBe("1.250");
  });
});

describe("formatos da transparência", () => {
  it("formata número, peso e real", () => {
    expect(fmtNum(1250)).toBe("1.250");
    expect(fmtPeso(500)).toMatch(/500/);
    expect(fmtPeso(2500)).toMatch(/t/);
    expect(fmtMoeda(10)).toMatch(/R\$/);
  });
});

describe("calcularAte", () => {
  const agora = Date.parse("2026-01-15T12:00:00.000Z");

  it("devolve null quando o prazo é indeterminado", () => {
    expect(calcularAte({ modo: "indeterminado" }, agora)).toEqual({ ate: null });
    expect(calcularAte(null, agora)).toEqual({ ate: null });
  });

  it("soma minutos, horas ou dias no modo relativo", () => {
    const r = calcularAte({ modo: "relativo", quantidade: 2, unidade: "horas" }, agora);
    expect("ate" in r && r.ate).toBe(new Date(agora + 2 * 60 * 60 * 1000).toISOString());
  });

  it("rejeita duração inválida", () => {
    const r = calcularAte({ modo: "relativo", quantidade: 0, unidade: "dias" }, agora);
    expect("erro" in r).toBe(true);
  });
});
