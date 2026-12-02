import { describe, expect, it } from "vitest";
import { DEFAULT_DRAFT, buildCalendar, draftError, sanitizeCalendar, type CalendarDraft } from "./calendars";

const draft = (patch: Partial<CalendarDraft>): CalendarDraft => ({ ...DEFAULT_DRAFT, name: "Eau", ...patch });

function ids() {
  let n = 0;
  return () => `id${++n}`;
}

describe("DEFAULT_DRAFT", () => {
  it("propose un calendrier chiffré bleu et une légende d'humeur", () => {
    expect(DEFAULT_DRAFT).toEqual({
      name: "",
      hue: "bleu",
      kind: "number",
      unit: "",
      decimals: 0,
      goal: "",
      options: [
        { label: "Super", hue: "vert" },
        { label: "Bien", hue: "vert-clair" },
        { label: "Bof", hue: "orange" },
        { label: "Mauvais", hue: "rouge" },
      ],
    });
  });
});

describe("draftError", () => {
  it("exige un nom", () => {
    expect(draftError(draft({ name: "  " }))).toBe("Donnez un nom au calendrier.");
  });
  it("accepte un objectif vide ou chiffré, refuse un objectif invalide", () => {
    expect(draftError(draft({ goal: " " }))).toBeNull();
    expect(draftError(draft({ goal: "8" }))).toBeNull();
    expect(draftError(draft({ goal: "huit" }))).toBe("L'objectif doit être un nombre positif.");
  });
  it("exige un nom pour chaque couleur", () => {
    expect(draftError(draft({ kind: "palette" }))).toBeNull();
    expect(draftError(draft({ kind: "palette", options: [{ label: "A", hue: "vert" }, { label: " ", hue: "rouge" }] }))).toBe(
      "Chaque couleur a besoin d'un nom.",
    );
  });
});

describe("buildCalendar", () => {
  it("construit un calendrier chiffré nettoyé", () => {
    expect(buildCalendar(draft({ name: " Eau ", unit: " verres ", decimals: 1, goal: "7,5" }), ids(), "2026-12-02")).toEqual({
      id: "id1",
      name: "Eau",
      hue: "bleu",
      createdAt: "2026-12-02",
      kind: "number",
      unit: "verres",
      decimals: 1,
      goal: 7.5,
    });
    expect(buildCalendar(draft({}), ids(), "2026-12-02")).toMatchObject({ goal: null });
  });
  it("construit une légende avec un identifiant par couleur", () => {
    expect(
      buildCalendar(
        draft({ name: "Humeur", hue: "jaune", kind: "palette", options: [{ label: " Bien ", hue: "vert" }, { label: "Bof", hue: "gris" }] }),
        ids(),
        "2026-12-02",
      ),
    ).toEqual({
      id: "id1",
      name: "Humeur",
      hue: "jaune",
      createdAt: "2026-12-02",
      kind: "palette",
      options: [
        { id: "id2", label: "Bien", hue: "vert" },
        { id: "id3", label: "Bof", hue: "gris" },
      ],
    });
  });
});

describe("sanitizeCalendar", () => {
  const number = { id: "c1", name: "Eau", hue: "bleu", createdAt: "2026-12-02", kind: "number", unit: "verres", decimals: 0, goal: 8 };
  const palette = {
    id: "c2",
    name: "Humeur",
    hue: "jaune",
    createdAt: "2026-12-02",
    kind: "palette",
    options: [
      { id: "o1", label: "Bien", hue: "vert" },
      { id: "o2", label: "Bof", hue: "rouge" },
    ],
  };

  it("garde un calendrier valide tel quel, sans champ en trop", () => {
    expect(sanitizeCalendar({ ...number, extra: 1 })).toEqual(number);
    expect(sanitizeCalendar(palette)).toEqual(palette);
  });

  it("ramène un objectif invalide à null", () => {
    expect(sanitizeCalendar({ ...number, goal: -1 })).toMatchObject({ goal: null });
    expect(sanitizeCalendar({ ...number, goal: Infinity })).toMatchObject({ goal: null });
    expect(sanitizeCalendar({ ...number, goal: "8" })).toMatchObject({ goal: null });
    expect(sanitizeCalendar({ ...number, goal: 0 })).toMatchObject({ goal: 0 });
  });

  it.each([
    ["pas un objet", null],
    ["texte", "x"],
    ["id manquant", { ...number, id: 3 }],
    ["id trop long", { ...number, id: "x".repeat(65) }],
    ["nom vide", { ...number, name: "" }],
    ["nom trop long", { ...number, name: "x".repeat(41) }],
    ["teinte inconnue", { ...number, hue: "fuchsia" }],
    ["date absente", { ...number, createdAt: 1 }],
    ["unité trop longue", { ...number, unit: "x".repeat(16) }],
    ["décimales invalides", { ...number, decimals: 3 }],
    ["type inconnu", { ...number, kind: "texte" }],
    ["type inconnu avec une légende", { ...palette, kind: "texte" }],
    ["options absentes", { ...palette, options: "x" }],
    ["une seule option", { ...palette, options: [palette.options[0]] }],
    ["trop d'options", { ...palette, options: Array.from({ length: 9 }, (_, i) => ({ ...palette.options[0], id: `o${i}` })) }],
    ["option invalide", { ...palette, options: [palette.options[0], null] }],
    ["option sans id", { ...palette, options: [palette.options[0], { label: "x", hue: "vert" }] }],
    ["libellé trop long", { ...palette, options: [palette.options[0], { id: "o", label: "x".repeat(21), hue: "vert" }] }],
    ["teinte d'option inconnue", { ...palette, options: [palette.options[0], { id: "o", label: "x", hue: "fuchsia" }] }],
  ])("refuse : %s", (_, raw) => {
    expect(sanitizeCalendar(raw)).toBeNull();
  });

  it("accepte les limites exactes", () => {
    expect(sanitizeCalendar({ ...number, id: "x".repeat(64), name: "x".repeat(40), unit: "x".repeat(15), decimals: 2 })).not.toBeNull();
    expect(sanitizeCalendar({ ...number, decimals: 1 })).not.toBeNull();
    const eight = Array.from({ length: 8 }, (_, i) => ({ id: `o${i}`, label: "x".repeat(20), hue: "vert" }));
    expect(sanitizeCalendar({ ...palette, options: eight })).not.toBeNull();
  });
});
