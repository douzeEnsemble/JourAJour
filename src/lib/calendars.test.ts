import { describe, expect, it } from "vitest";
import {
  DEFAULT_DRAFT,
  buildCalendar,
  draftError,
  draftOf,
  moveCalendar,
  sanitizeCalendar,
  updateCalendar,
  type Calendar,
  type CalendarDraft,
} from "./calendars";

const draft = (patch: Partial<CalendarDraft>): CalendarDraft => ({ ...DEFAULT_DRAFT, name: "Eau", ...patch });

function ids() {
  let n = 0;
  return () => `id${++n}`;
}

describe("DEFAULT_DRAFT", () => {
  it("propose un calendrier chiffré bleu et une légende d'humeur", () => {
    expect(DEFAULT_DRAFT).toEqual({
      name: "",
      kind: "number",
      unit: "",
      decimals: 0,
      step: "1",
      goal: "",
      atMost: false,
      scale: "",
      scaleMin: "",
      scaleMax: "",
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
  it("le pas doit être un nombre strictement positif, représentable à la précision du calendrier", () => {
    expect(draftError(draft({ step: "5" }))).toBeNull();
    expect(draftError(draft({ decimals: 1, step: "0,5" }))).toBeNull();
    for (const step of ["", "0", "-1", "abc", "0,4"]) {
      expect(draftError(draft({ step }))).toBe("Le pas doit être un nombre positif, au plus fin d'une décimale du calendrier.");
    }
  });
  it("une palette de couleurs exige un minimum et un maximum, le maximum au-dessus", () => {
    const scaled = (scaleMin: string, scaleMax: string) => draftError(draft({ scale: "feu", scaleMin, scaleMax }));
    expect(scaled("0", "10")).toBeNull();
    expect(draftError(draft({ decimals: 1, scale: "feu", scaleMin: "0,5", scaleMax: "0,6" }))).toBeNull();
    expect(scaled("", "10")).toBe("Donnez un minimum et un maximum aux couleurs (nombres positifs).");
    expect(scaled("0", "dix")).toBe("Donnez un minimum et un maximum aux couleurs (nombres positifs).");
    expect(scaled("5", "5")).toBe("Le maximum des couleurs doit dépasser le minimum.");
    expect(scaled("6", "5")).toBe("Le maximum des couleurs doit dépasser le minimum.");
    expect(draftError(draft({ scaleMin: "x", scaleMax: "y" }))).toBeNull();
    expect(draftError(draft({ goal: "x", scale: "feu" }))).toBe("L'objectif doit être un nombre positif.");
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
      createdAt: "2026-12-02",
      kind: "number",
      unit: "verres",
      decimals: 1,
      step: 1,
      goal: 7.5,
      atMost: false,
      scale: null,
    });
    expect(buildCalendar(draft({ decimals: 1, step: "0,5" }), ids(), "2026-12-02")).toMatchObject({ step: 0.5 });
    expect(buildCalendar(draft({ step: "250" }), ids(), "2026-12-02")).toMatchObject({ step: 250 });
    expect(buildCalendar(draft({}), ids(), "2026-12-02")).toMatchObject({ goal: null });
    expect(buildCalendar(draft({ goal: "0", atMost: true }), ids(), "2026-12-02")).toMatchObject({ goal: 0, atMost: true });
    expect(buildCalendar(draft({ decimals: 1, scale: "feu", scaleMin: "4,5", scaleMax: "9" }), ids(), "2026-12-02")).toMatchObject({
      scale: { palette: "feu", min: 4.5, max: 9 },
    });
  });
  it("construit une légende avec un identifiant par couleur", () => {
    expect(
      buildCalendar(
        draft({ name: "Humeur", kind: "palette", options: [{ label: " Bien ", hue: "vert" }, { label: "Bof", hue: "gris" }] }),
        ids(),
        "2026-12-02",
      ),
    ).toEqual({
      id: "id1",
      name: "Humeur",
      createdAt: "2026-12-02",
      kind: "palette",
      options: [
        { id: "id2", label: "Bien", hue: "vert" },
        { id: "id3", label: "Bof", hue: "gris" },
      ],
    });
  });
});

describe("modification", () => {
  const water: Calendar = { id: "eau", name: "Eau", createdAt: "2026-11-01", kind: "number", unit: "verres", decimals: 1, step: 1, goal: 7.5, atMost: false, scale: null };
  const mood: Calendar = {
    id: "humeur",
    name: "Humeur",
    createdAt: "2026-11-02",
    kind: "palette",
    options: [
      { id: "a", label: "Bien", hue: "vert" },
      { id: "b", label: "Bof", hue: "orange" },
    ],
  };
  let n = 0;
  const newId = () => `n${++n}`;

  it("draftOf préremplit le formulaire d'un calendrier chiffré", () => {
    expect(draftOf(water)).toEqual({ ...DEFAULT_DRAFT, name: "Eau", kind: "number", unit: "verres", decimals: 1, step: "1", goal: "7,5" });
    expect(draftOf({ ...water, step: 0.5 }).step).toBe("0,5");
    expect(draftOf({ ...water, scale: { palette: "bleus", min: 0.5, max: 12 } })).toMatchObject({ scale: "bleus", scaleMin: "0,5", scaleMax: "12" });
    expect(draftOf({ ...water, goal: null }).goal).toBe("");
    expect(draftOf({ ...water, goal: 8 }).goal).toBe("8");
    expect(draftOf({ ...water, atMost: true, scale: null }).atMost).toBe(true);
  });

  it("draftOf préremplit la légende, sans la partager avec le calendrier", () => {
    const draft = draftOf(mood);
    expect(draft).toEqual({ ...DEFAULT_DRAFT, name: "Humeur", kind: "palette", options: mood.options });
    expect(draft.options[0]).not.toBe(mood.options[0]);
  });

  it("updateCalendar garde identifiant, date et type, et les couleurs déjà enregistrées", () => {
    n = 0;
    const draft: CalendarDraft = {
      ...draftOf(mood),
      name: " Moral ",
      kind: "number",
      options: [{ id: "b", label: "Moyen ", hue: "jaune" }, { label: "Top", hue: "vert" }],
    };
    expect(updateCalendar(mood, draft, newId)).toEqual({
      id: "humeur",
      name: "Moral",
      createdAt: "2026-11-02",
      kind: "palette",
      options: [
        { id: "b", label: "Moyen", hue: "jaune" },
        { id: "n1", label: "Top", hue: "vert" },
      ],
    });
    expect(updateCalendar(water, { ...draftOf(water), goal: "" }, newId)).toEqual({ ...water, goal: null });
  });

  it("moveCalendar déplace sans sortir de la liste", () => {
    const list = [water, mood, { ...water, id: "x" }];
    const ids = (cals: Calendar[]) => cals.map((c) => c.id).join();
    expect(ids(moveCalendar(list, "humeur", -1))).toBe("humeur,eau,x");
    expect(ids(moveCalendar(list, "humeur", 1))).toBe("eau,x,humeur");
    expect(ids(moveCalendar(list, "eau", 2))).toBe("humeur,x,eau");
    expect(ids(moveCalendar(list, "eau", -1))).toBe("eau,humeur,x");
    expect(ids(moveCalendar(list, "x", 1))).toBe("eau,humeur,x");
    expect(ids(list)).toBe("eau,humeur,x");
  });
});

describe("sanitizeCalendar", () => {
  const number = { id: "c1", name: "Eau", createdAt: "2026-12-02", kind: "number", unit: "verres", decimals: 0, step: 1, goal: 8, atMost: true, scale: null };
  const palette = {
    id: "c2",
    name: "Humeur",
    createdAt: "2026-12-02",
    kind: "palette",
    options: [
      { id: "o1", label: "Bien", hue: "vert" },
      { id: "o2", label: "Bof", hue: "rouge" },
    ],
  };

  it("garde une échelle de couleurs valide, écarte les autres", () => {
    const scale = { palette: "feu", min: 0, max: 10 };
    expect(sanitizeCalendar({ ...number, scale })).toMatchObject({ scale });
    expect(sanitizeCalendar({ ...number, scale: { ...scale, extra: 1 } })).toMatchObject({ scale });
    for (const bad of [undefined, "feu", { ...scale, palette: "inconnue" }, { ...scale, min: -1 }, { ...scale, max: Infinity }, { ...scale, max: "10" }, { ...scale, max: 0 }, { ...scale, min: "0" }]) {
      expect(sanitizeCalendar({ ...number, scale: bad })).toMatchObject({ scale: null });
    }
  });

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

  it("objectif « au moins » si le sens manque ou est invalide (données d'avant ce réglage)", () => {
    const { atMost: _, ...old } = number;
    expect(sanitizeCalendar(old)).toMatchObject({ atMost: false, scale: null });
    expect(sanitizeCalendar({ ...number, atMost: "oui" })).toMatchObject({ atMost: false, scale: null });
  });

  it.each([
    ["pas un objet", null],
    ["texte", "x"],
    ["id manquant", { ...number, id: 3 }],
    ["id trop long", { ...number, id: "x".repeat(65) }],
    ["nom vide", { ...number, name: "" }],
    ["nom trop long", { ...number, name: "x".repeat(41) }],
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

  it("ignore la couleur d'un ancien calendrier, qui n'existe plus", () => {
    const old = sanitizeCalendar({ ...number, hue: "fuchsia" })!;
    expect(old).not.toBeNull();
    expect("hue" in old).toBe(false);
  });

  it("relit le pas, 1 s'il est absent ou invalide", () => {
    expect(sanitizeCalendar({ ...number, step: 0.5 })).toMatchObject({ step: 0.5 });
    for (const step of [undefined, 0, -2, "3", NaN]) expect(sanitizeCalendar({ ...number, step })).toMatchObject({ step: 1 });
  });

  it("accepte les limites exactes", () => {
    expect(sanitizeCalendar({ ...number, id: "x".repeat(64), name: "x".repeat(40), unit: "x".repeat(15), decimals: 2 })).not.toBeNull();
    expect(sanitizeCalendar({ ...number, decimals: 1 })).not.toBeNull();
    const eight = Array.from({ length: 8 }, (_, i) => ({ id: `o${i}`, label: "x".repeat(20), hue: "vert" }));
    expect(sanitizeCalendar({ ...palette, options: eight })).not.toBeNull();
  });
});
