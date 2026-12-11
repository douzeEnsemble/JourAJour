import { describe, expect, it } from "vitest";
import type { NumberCalendar, PaletteCalendar } from "./calendars";
import { legendHues, entryReachesGoal, valueLook, filledCount, goalReached, levelReference, meetsGoal, yearReference, numberLevel, numberLook, numberStats, paletteCounts } from "./stats";

const steps: NumberCalendar = { id: "pas", name: "Pas", createdAt: "", kind: "number", unit: "pas", decimals: 0, step: 1, goal: 8000, atMost: false, scale: null };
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
  it("objectif « au plus » : jours sous l'objectif, objectif pile compris", () => {
    const entries = { pas: { "2026-11-01": { value: 0 }, "2026-11-02": { value: 2 }, "2026-11-03": { value: 3 } } };
    expect(numberStats({ ...steps, goal: 2, atMost: true, scale: null }, entries, days).goalDays).toBe(2);
  });
});

describe("meetsGoal", () => {
  it("au moins ou au plus l'objectif, objectif pile compris", () => {
    expect([1, 2, 3].map((v) => meetsGoal(2, false, v))).toEqual([false, true, true]);
    expect([1, 2, 3].map((v) => meetsGoal(2, true, v))).toEqual([true, true, false]);
  });
});

describe("paletteCounts", () => {
  it("compte les jours par couleur", () => {
    const mood: PaletteCalendar = {
      id: "humeur",
      name: "Humeur",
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
    const scale = { limit: null, top: 8 };
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8, 12].map((v) => numberLevel(v, scale))).toEqual([1, 1, 1, 2, 2, 3, 3, 4, 4, 4]);
    expect(numberLevel(0.5, scale)).toBe(1);
    expect(numberLevel(2.5, scale)).toBe(2);
  });
  it("une référence nulle est toujours atteinte", () => {
    expect(numberLevel(0, { limit: null, top: 0 })).toBe(4);
  });
  it("avec une limite : 1 jusqu'à elle, puis de 2 à 4 jusqu'au plus grand chiffre", () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8].map((v) => numberLevel(v, { limit: 2, top: 8 }))).toEqual([1, 1, 1, 2, 2, 3, 3, 4, 4]);
    expect([0, 0.5, 1, 4].map((v) => numberLevel(v, { limit: 0, top: 4 }))).toEqual([1, 2, 2, 4]);
    expect(numberLevel(0, { limit: 0, top: 0 })).toBe(1);
  });
});

describe("numberLook", () => {
  it("la teinte du calendrier à l'intensité de numberLevel, ou la teinte pleine de l'échelle", () => {
    const scale = { limit: null, top: 8000 };
    expect(numberLook(steps, 4000, scale)).toEqual({ level: 2, hue: "ardoise" });
    expect(numberLook({ ...steps, scale: { palette: "feu", min: 0, max: 9000 } }, 4000, scale)).toEqual({ level: 4, hue: "jaune" });
  });
});

describe("legendHues", () => {
  it("la légende d'un calendrier en couleurs, la palette d'une échelle, ou l'ardoise d'un chiffre sans échelle", () => {
    const mood: PaletteCalendar = { id: "humeur", name: "Humeur", createdAt: "", kind: "palette", options: [{ id: "a", label: "A", hue: "vert" }, { id: "b", label: "B", hue: "rouge" }] };
    expect(legendHues(mood)).toEqual(["vert", "rouge"]);
    expect(legendHues({ ...steps, scale: { palette: "feu", min: 0, max: 9000 } })).toEqual(["vert", "jaune", "rouge"]);
    expect(legendHues(steps)).toEqual(["ardoise"]);
  });
});

describe("entryReachesGoal", () => {
  const mood: PaletteCalendar = { id: "humeur", name: "Humeur", createdAt: "", kind: "palette", options: [{ id: "a", label: "A", hue: "vert" }, { id: "b", label: "B", hue: "rouge" }] };
  it("vrai seulement pour un chiffre qui atteint l'objectif", () => {
    expect(entryReachesGoal(steps, { value: 8000 })).toBe(true);
    expect(entryReachesGoal(steps, { value: 7999 })).toBe(false);
    expect(entryReachesGoal(steps, undefined)).toBe(false);
    expect(entryReachesGoal({ ...steps, goal: null }, { value: 9000 })).toBe(false);
  });
  it("jamais pour un calendrier en couleurs, même si ses champs ressemblent à un objectif", () => {
    expect(entryReachesGoal(mood, { value: "a" })).toBe(false);
    // Une donnée mal formée : sans le test du type, ce chiffre dépasserait l'objectif 0.
    expect(entryReachesGoal({ ...mood, goal: 0, atMost: false } as never, { value: 5 })).toBe(false);
  });
});

describe("valueLook", () => {
  const scale = { limit: null, top: 8000 };
  const mood: PaletteCalendar = { id: "humeur", name: "Humeur", createdAt: "", kind: "palette", options: [{ id: "a", label: "A", hue: "vert" }, { id: "b", label: "B", hue: "rouge" }] };
  it("neutre tant que rien n'est saisi", () => {
    expect(valueLook(steps, undefined, scale)).toEqual({ level: 0, hue: "ardoise" });
    expect(valueLook(mood, undefined, scale)).toEqual({ level: 0, hue: "ardoise" });
  });
  it("un chiffre : l'ardoise sans palette, la teinte de sa tranche avec une palette", () => {
    expect(valueLook(steps, { value: 4000 }, scale)).toEqual({ level: 2, hue: "ardoise" });
    expect(valueLook(steps, { value: 8000 }, scale)).toEqual({ level: 4, hue: "ardoise" });
    expect(valueLook({ ...steps, scale: { palette: "feu", min: 0, max: 9000 } }, { value: 4000 }, scale)).toEqual({ level: 4, hue: "jaune" });
  });
  it("des couleurs : celle du jour", () => {
    expect(valueLook(mood, { value: "b" }, scale)).toEqual({ level: 4, hue: "rouge" });
  });
});

describe("goalReached", () => {
  it("« au moins » : atteint dès l'objectif, pile compris", () => {
    expect(goalReached(steps, 7999)).toBe(false);
    expect(goalReached(steps, 8000)).toBe(true);
  });
  it("« au plus » : atteint tant qu'on reste sous la limite", () => {
    expect(goalReached({ ...steps, goal: 2, atMost: true }, 2)).toBe(true);
    expect(goalReached({ ...steps, goal: 2, atMost: true }, 3)).toBe(false);
  });
  it("jamais sans objectif", () => {
    expect(goalReached({ ...steps, goal: null }, 9000)).toBe(false);
  });
});

describe("levelReference", () => {
  const entries = { pas: { "2026-11-01": { value: 6000 }, "2026-11-03": { value: 12000 }, "2026-12-01": { value: 99999 } } };
  it("l'objectif s'il existe", () => {
    expect(levelReference(steps, entries, days)).toEqual({ limit: null, top: 8000 });
    expect(levelReference({ ...steps, goal: 0 }, entries, days)).toEqual({ limit: null, top: 0 });
  });
  it("sinon le plus grand chiffre des jours donnés, 0 sans saisie", () => {
    expect(levelReference({ ...steps, goal: null }, entries, days)).toEqual({ limit: null, top: 12000 });
    expect(levelReference({ ...steps, goal: null }, {}, days)).toEqual({ limit: null, top: 0 });
    expect(levelReference({ ...steps, goal: null }, { pas: { "2026-11-02": { value: 3 } } }, days)).toEqual({ limit: null, top: 3 });
  });
  it("objectif « au plus » : il devient la limite, le plus grand chiffre l'intensité pleine", () => {
    expect(levelReference({ ...steps, goal: 0, atMost: true, scale: null }, entries, days)).toEqual({ limit: 0, top: 12000 });
    expect(levelReference({ ...steps, goal: null, atMost: true, scale: null }, entries, days)).toEqual({ limit: null, top: 12000 });
  });
  it("0 pour un calendrier en couleurs", () => {
    const palette: PaletteCalendar = { id: "pas", name: "", createdAt: "", kind: "palette", options: [] };
    expect(levelReference(palette, { pas: { "2026-11-01": { value: "x" } } }, days)).toEqual({ limit: null, top: 0 });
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
    expect(yearReference({ ...steps, goal: null }, entries, 2026)).toEqual({ limit: null, top: 9 });
    expect(yearReference(steps, entries, 2026)).toEqual({ limit: null, top: 8000 });
  });
});
