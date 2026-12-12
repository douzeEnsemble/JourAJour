import { describe, expect, it } from "vitest";
import { DEFAULT_DRAFT } from "./calendars";
import { isHueId } from "./hues";
import { PALETTES, applyPalette, paletteHues, paletteOf, scaleBands, scaleHue, unusedHue, usesPalette } from "./palettes";

const byId = (id: string) => PALETTES.find((p) => p.id === id)!;
const legend = (...hues: string[]) => hues.map((hue, i) => ({ label: `L${i}`, hue }));

describe("PALETTES", () => {
  it("propose des jeux de teintes nommés", () => {
    expect(PALETTES.map((p) => `${p.id}:${p.name}:${p.hues.join(",")}`)).toEqual([
      "vert-rouge:Du vert au rouge:vert,vert-clair,jaune,orange,rouge",
      "feu:Feu tricolore:vert,jaune,rouge",
      "bleus:Bleus:bleu-ciel,bleu,violet",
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
    expect(paletteHues(byId("bleus"), 7)).toEqual(["bleu-ciel", "bleu", "violet", "bleu-ciel", "bleu", "violet", "bleu-ciel"]);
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
    expect(usesPalette(legend("bleu-ciel", "violet"), byId("bleus"))).toBe(true);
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

describe("paletteOf", () => {
  it("trouve une palette par son identifiant, rien sinon", () => {
    expect(paletteOf("feu")).toBe(PALETTES[1]);
    expect(paletteOf("inconnue")).toBeUndefined();
    expect(paletteOf(undefined)).toBeUndefined();
  });
});

describe("scaleHue", () => {
  it("partage l'écart en tranches égales, une par teinte, et garde la teinte du bout au-delà", () => {
    const scale = { palette: "feu", min: 0, max: 9 };
    expect([-5, 0, 2.9, 3, 5.9, 6, 9, 20].map((v) => scaleHue(scale, v))).toEqual(["vert", "vert", "vert", "jaune", "jaune", "rouge", "rouge", "rouge"]);
    expect([4, 5, 6, 7, 8].map((v) => scaleHue({ palette: "vert-rouge", min: 4, max: 8 }, v))).toEqual(["vert", "vert-clair", "jaune", "orange", "rouge"]);
  });
});

describe("scaleBands", () => {
  it("une ligne par teinte : moins de, de à, et plus ; mêmes tranches que scaleHue", () => {
    expect(scaleBands({ palette: "feu", min: 0, max: 9 })).toEqual([
      { hue: "vert", label: "moins de 3" },
      { hue: "jaune", label: "3 à 6" },
      { hue: "rouge", label: "6 et plus" },
    ]);
    const scale = { palette: "bleus", min: 1, max: 5 };
    for (const [value, i] of [[0, 0], [2.3, 0], [2.4, 1], [3.7, 2], [9, 2]] as const) {
      expect(scaleBands(scale)[i].hue).toBe(scaleHue(scale, value));
    }
  });

  it("l'unité suit chaque nombre", () => {
    expect(scaleBands({ palette: "feu", min: 0, max: 9 }, "verres").map((band) => band.label)).toEqual(["moins de 3 verres", "3 à 6 verres", "6 verres et plus"]);
  });

  it("des bornes arrondies à deux décimales, en français, avec autant de lignes que de teintes", () => {
    const bands = scaleBands({ palette: "vert-rouge", min: 1000, max: 1012.5 });
    expect(bands.map((band) => band.label)).toEqual(["moins de 1\u202f002,5", "1\u202f002,5 à 1\u202f005", "1\u202f005 à 1\u202f007,5", "1\u202f007,5 à 1\u202f010", "1\u202f010 et plus"]);
    expect(scaleBands({ palette: "feu", min: 0, max: 1 }).map((band) => band.label)).toEqual(["moins de 0,33", "0,33 à 0,67", "0,67 et plus"]);
  });
});
