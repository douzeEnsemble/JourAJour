import { describe, expect, it } from "vitest";
import { formatAmount, parseAmount, shiftAmount, unitFor } from "./amount";

describe("unitFor", () => {
  it("met au singulier jusqu'à 2 exclu : « 0 verre », « 1,5 verre », « 2 verres »", () => {
    expect(unitFor("verres", 0)).toBe("verre");
    expect(unitFor("verres", 1)).toBe("verre");
    expect(unitFor("verres", 1.5)).toBe("verre");
    expect(unitFor("verres", 1.99)).toBe("verre");
    expect(unitFor("verres", 2)).toBe("verres");
    expect(unitFor("verres", 12)).toBe("verres");
  });
  it("garde un mot qui ne change pas : « pas », « fois », « jus », une unité sans s, et « s »", () => {
    for (const unit of ["pas", "fois", "jus", "km", "", "s", "x"]) expect(unitFor(unit, 1)).toBe(unit);
    expect(unitFor("cafés", 1)).toBe("café");
    expect(unitFor("kilos", 1)).toBe("kilo");
    expect(unitFor("verresX", 1)).toBe("verresX");
  });
});

describe("parseAmount", () => {
  it("accepte la virgule, le point et les espaces autour", () => {
    expect(parseAmount(" 7,5 ", 1)).toBe(7.5);
    expect(parseAmount("7.25", 2)).toBe(7.25);
    expect(parseAmount("12", 0)).toBe(12);
  });
  it("arrondit aux décimales du calendrier", () => {
    expect(parseAmount("7,46", 1)).toBe(7.5);
    expect(parseAmount("7,6", 0)).toBe(8);
  });
  it("refuse le vide, le négatif et le texte", () => {
    expect(parseAmount("", 0)).toBeNull();
    expect(parseAmount("-3", 0)).toBeNull();
    expect(parseAmount("3 verres", 0)).toBeNull();
    expect(parseAmount("a3", 0)).toBeNull();
    expect(parseAmount("3.", 0)).toBeNull();
  });
});

describe("formatAmount", () => {
  it("écrit à la française", () => {
    expect(formatAmount(11240, 0)).toBe("11 240");
    expect(formatAmount(7.5, 1)).toBe("7,5");
    expect(formatAmount(7, 2)).toBe("7,00");
    expect(formatAmount(7.456, 2)).toBe("7,46");
  });
});

describe("shiftAmount", () => {
  it("ajoute et retire sans erreur d'arrondi", () => {
    expect(shiftAmount(0.1, 0.2)).toBe(0.3);
    expect(shiftAmount(1.5, -0.25)).toBe(1.25);
  });
  it("ne descend jamais sous 0", () => {
    expect(shiftAmount(1, -3)).toBe(0);
    expect(shiftAmount(0, 0)).toBe(0);
  });
});
