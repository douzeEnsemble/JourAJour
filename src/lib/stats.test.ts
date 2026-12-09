import { describe, expect, it } from "vitest";
import type { NumberCalendar, PaletteCalendar } from "./calendars";
import { filledCount, levelReference, yearReference, numberLevel, numberStats, paletteCounts } from "./stats";

const steps: NumberCalendar = { id: "pas", name: "Pas", hue: "rouge", createdAt: "", kind: "number", unit: "pas", decimals: 0, goal: 8000 };
const days = ["2026-11-01", "2026-11-02", "2026-11-03", "2026-11-04"];

describe("numberStats", () => {
  it("calcule total, moyenne et jours à l'objectif (objectif atteint pile compris)", () => {
    const entries = { pas: { "2026-11-01": { value: 6000 }, "2026-11-02": { value: 8000 }, "2026-11-04": { value: 10000 }, "2026-12-01": { value: 1 } } };
    expect(numberStats(steps, entries, days)).toEqual({ count: 3, total: 24000, average: 8000, goalDays: 2 });
  });
  it("sans saisie ni objectif", () => {
    expect(numberStats({ ...steps, goal: null }, {}, days)).toEqual({ count: 0, total: 0, average: null, goalDays: null });
    expect(numberStats(steps, {}, days)).toEqual({ count: 0, total: 0, average: null, goalDays: 0 });
  });
});

describe("paletteCounts", () => {
  it("compte les jours par couleur", () => {
    const mood: PaletteCalendar = {
      id: "humeur",
      name: "Humeur",
      hue: "jaune",
      createdAt: "",
      kind: "palette",
      options: [
        { id: "bien", label: "Bien", hue: "vert" },
        { id: "bof", label: "Bof", hue: "orange" },
        { id: "mal", label: "Mal", hue: "rouge" },
      ],
    };
    const entries = { humeur: { "2026-11-01": { value: "bien" }, "2026-11-02": { value: "bien" }, "2026-11-03": { value: "bof" }, "2026-12-01": { value: "mal" } } };
    expect(paletteCounts(mood, entries, days)).toEqual([2, 1, 0]);
    expect(paletteCounts(mood, {}, days)).toEqual([0, 0, 0]);
  });
});

describe("numberLevel", () => {
  it("de 1 à 4 selon la part de la référence", () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8, 12].map((v) => numberLevel(v, 8))).toEqual([1, 1, 1, 2, 2, 3, 3, 4, 4, 4]);
    expect(numberLevel(0.5, 8)).toBe(1);
    expect(numberLevel(2.5, 8)).toBe(2);
  });
  it("une référence nulle est toujours atteinte", () => {
    expect(numberLevel(0, 0)).toBe(4);
  });
});

describe("levelReference", () => {
  const entries = { pas: { "2026-11-01": { value: 6000 }, "2026-11-03": { value: 12000 }, "2026-12-01": { value: 99999 } } };
  it("l'objectif s'il existe", () => {
    expect(levelReference(steps, entries, days)).toBe(8000);
    expect(levelReference({ ...steps, goal: 0 }, entries, days)).toBe(0);
  });
  it("sinon le plus grand chiffre des jours donnés, 0 sans saisie", () => {
    expect(levelReference({ ...steps, goal: null }, entries, days)).toBe(12000);
    expect(levelReference({ ...steps, goal: null }, {}, days)).toBe(0);
    expect(levelReference({ ...steps, goal: null }, { pas: { "2026-11-02": { value: 3 } } }, days)).toBe(3);
  });
  it("0 pour un calendrier en couleurs", () => {
    const palette: PaletteCalendar = { id: "pas", name: "", hue: "rouge", createdAt: "", kind: "palette", options: [] };
    expect(levelReference(palette, { pas: { "2026-11-01": { value: "x" } } }, days)).toBe(0);
  });
});

describe("filledCount", () => {
  it("compte les jours saisis parmi ceux donnés", () => {
    expect(filledCount("pas", { pas: { "2026-11-01": { value: 0 }, "2026-11-04": { value: 1 }, "2026-12-01": { value: 1 } } }, days)).toBe(2);
    expect(filledCount("pas", {}, days)).toBe(0);
  });
});

describe("yearReference", () => {
  it("le plus grand chiffre de l'année civile, sans déborder sur les autres", () => {
    const entries = { pas: { "2025-12-31": { value: 50 }, "2026-01-01": { value: 7 }, "2026-12-31": { value: 9 }, "2027-01-01": { value: 40 } } };
    expect(yearReference({ ...steps, goal: null }, entries, 2026)).toBe(9);
    expect(yearReference(steps, entries, 2026)).toBe(8000);
  });
});
