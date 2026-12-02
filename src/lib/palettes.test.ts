import { describe, expect, it } from "vitest";
import { DEFAULT_DRAFT } from "./calendars";
import { isHueId } from "./hues";
import { PALETTES, applyPalette, paletteHues, unusedHue, usesPalette } from "./palettes";

const byId = (id: string) => PALETTES.find((p) => p.id === id)!;
const legend = (...hues: string[]) => hues.map((hue, i) => ({ label: `L${i}`, hue }));

describe("PALETTES", () => {
  it("propose des jeux de teintes nommés", () => {
    expect(PALETTES.map((p) => `${p.id}:${p.name}:${p.hues.join(",")}`)).toEqual([
      "vert-rouge:Du vert au rouge:vert,vert-clair,jaune,orange,rouge",
      "feu:Feu tricolore:vert,jaune,rouge",
      "bleus:Bleus:bleu-ciel,bleu,indigo",
      "chaud:Chaud:jaune,ambre,orange,corail,rouge,framboise",
      "froid:Froid:menthe,turquoise,bleu-ciel,bleu,indigo,violet",
      "pastel:Pastel:rose,sable,menthe,bleu-ciel,lavande",
      "terre:Terre:sable,olive,marron,ardoise",
      "arc-en-ciel:Arc-en-ciel:rouge,orange,jaune,vert,bleu,violet",
    ]);
  });

  it.each(PALETTES.map((p) => [p.name, p] as const))("%s : teintes connues et distinctes", (_, palette) => {
    expect(palette.hues.every(isHueId)).toBe(true);
    expect(new Set(palette.hues).size).toBe(palette.hues.length);
  });
});

describe("paletteHues", () => {
  it("répartit les teintes de la première à la dernière", () => {
    const vertRouge = byId("vert-rouge");
    expect(paletteHues(vertRouge, 2)).toEqual(["vert", "rouge"]);
    expect(paletteHues(vertRouge, 3)).toEqual(["vert", "jaune", "rouge"]);
    expect(paletteHues(vertRouge, 4)).toEqual(["vert", "vert-clair", "orange", "rouge"]);
    expect(paletteHues(vertRouge, 5)).toEqual(["vert", "vert-clair", "jaune", "orange", "rouge"]);
  });
  it("reprend les teintes en boucle pour une légende plus longue", () => {
    expect(paletteHues(byId("feu"), 4)).toEqual(["vert", "jaune", "rouge", "vert"]);
    expect(paletteHues(byId("bleus"), 7)).toEqual(["bleu-ciel", "bleu", "indigo", "bleu-ciel", "bleu", "indigo", "bleu-ciel"]);
  });
});

describe("applyPalette", () => {
  it("ne change que les teintes, ni les noms ni leur nombre", () => {
    const before = [
      { label: "Oui", hue: "gris" },
      { label: "Non", hue: "gris" },
    ];
    expect(applyPalette(before, byId("feu"))).toEqual([
      { label: "Oui", hue: "vert" },
      { label: "Non", hue: "rouge" },
    ]);
    expect(before[0].hue).toBe("gris");
  });
});

describe("usesPalette", () => {
  it("reconnaît les teintes d'une palette, quel que soit le nombre de couleurs", () => {
    expect(usesPalette(DEFAULT_DRAFT.options, byId("vert-rouge"))).toBe(true);
    expect(usesPalette(legend("vert", "jaune", "rouge"), byId("vert-rouge"))).toBe(true);
    expect(usesPalette(legend("vert", "jaune", "rouge"), byId("feu"))).toBe(true);
    expect(usesPalette(legend("bleu-ciel", "indigo"), byId("bleus"))).toBe(true);
    expect(usesPalette(legend("vert", "jaune", "rouge", "vert"), byId("feu"))).toBe(true);
  });
  it("refuse si une teinte ou l'ordre diffère", () => {
    expect(usesPalette(legend("rouge", "vert"), byId("feu"))).toBe(false);
    expect(usesPalette(legend("vert", "jaune", "bleu"), byId("vert-rouge"))).toBe(false);
    expect(usesPalette(DEFAULT_DRAFT.options, byId("feu"))).toBe(false);
  });
});

describe("unusedHue", () => {
  it("donne la première teinte libre", () => {
    expect(unusedHue([])).toBe("rouge");
    expect(unusedHue(DEFAULT_DRAFT.options)).toBe("framboise");
    expect(unusedHue(legend("rouge", "framboise"))).toBe("rose");
  });
});
