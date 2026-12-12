import { describe, expect, it } from "vitest";
import { buildCalendar, draftError } from "./calendars";
import { TEMPLATES } from "./templates";

describe("TEMPLATES", () => {
  it("quatre modèles, chacun un brouillon valide qui devient un calendrier du bon type", () => {
    expect(TEMPLATES.map((t) => [t.id, t.label, t.hint])).toEqual([
      ["eau", "Eau", "chiffre · L"],
      ["sommeil", "Sommeil", "chiffre · h"],
      ["humeur", "Humeur", "couleurs · 5 choix"],
      ["sport", "Sport", "oui / non · deux couleurs"],
    ]);
    for (const { draft, label } of TEMPLATES) {
      expect(draftError(draft)).toBeNull();
      expect(buildCalendar(draft, () => "x", "2026-12-01").name).toBe(label);
    }
  });

  it("les chiffres ont leur pas et leur objectif, les couleurs leur légende", () => {
    const [water, sleep, mood, sport] = TEMPLATES.map((t) => buildCalendar(t.draft, () => "x", "2026-12-01"));
    expect(water).toMatchObject({ kind: "number", unit: "L", decimals: 2, step: 0.25, goal: 2, atMost: false });
    expect(sleep).toMatchObject({ kind: "number", unit: "h", decimals: 1, step: 0.5, goal: 8 });
    expect(TEMPLATES.map((t) => t.draft.kind)).toEqual(["number", "number", "palette", "palette"]);
    expect(mood.kind).toBe("palette");
    expect(mood.kind === "palette" && mood.options.map((o) => [o.label, o.hue])).toEqual([
      ["Top", "vert"],
      ["Bien", "vert-clair"],
      ["Ok", "jaune"],
      ["Moyen", "orange"],
      ["Bof", "rouge"],
    ]);
    expect(sport.kind).toBe("palette");
    expect(sport.kind === "palette" && sport.options.map((o) => [o.label, o.hue])).toEqual([["Oui", "vert"], ["Non", "gris"]]);
  });
});
