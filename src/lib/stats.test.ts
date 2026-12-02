import { describe, expect, it } from "vitest";
import type { NumberCalendar, PaletteCalendar } from "./calendars";
import { numberStats, paletteCounts } from "./stats";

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
