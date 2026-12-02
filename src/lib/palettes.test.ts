import { describe, expect, it } from "vitest";
import { MAX_OPTIONS, MIN_OPTIONS } from "./calendars";
import { isHueId } from "./hues";
import { PALETTES, paletteOf, unusedHue } from "./palettes";

describe("PALETTES", () => {
  it("propose des légendes nommées", () => {
    expect(PALETTES.map((p) => `${p.id}:${p.name}:${p.options.map((o) => `${o.label}/${o.hue}`).join(",")}`)).toEqual([
      "humeur:Humeur:Super/vert,Bien/vert-clair,Bof/orange,Mauvais/rouge",
      "feu:Feu tricolore:Bien/vert,Moyen/jaune,Mal/rouge",
      "echelle:Échelle de 5:Très bien/vert,Bien/vert-clair,Moyen/jaune,Mauvais/orange,Très mauvais/rouge",
      "oui-non:Oui / non:Oui/vert,Non/rouge",
      "intensite:Intensité:Faible/bleu-ciel,Moyenne/bleu,Forte/indigo",
      "pastel:Pastel:Rose/rose,Sable/sable,Menthe/menthe,Ciel/bleu-ciel,Lavande/lavande",
      "arc-en-ciel:Arc-en-ciel:Rouge/rouge,Orange/orange,Jaune/jaune,Vert/vert,Bleu/bleu,Violet/violet",
    ]);
  });

  it.each(PALETTES.map((p) => [p.name, p] as const))("%s respecte les limites d'une légende", (_, palette) => {
    expect(palette.options.length).toBeGreaterThanOrEqual(MIN_OPTIONS);
    expect(palette.options.length).toBeLessThanOrEqual(MAX_OPTIONS);
    expect(palette.options.every((o) => isHueId(o.hue))).toBe(true);
    expect(new Set(palette.options.map((o) => o.hue)).size).toBe(palette.options.length);
  });
});

describe("paletteOf", () => {
  it("reconnaît une palette à ses teintes, noms changés ou non", () => {
    expect(paletteOf(PALETTES[1].options)).toBe(PALETTES[1]);
    expect(paletteOf([{ label: "A", hue: "vert" }, { label: "B", hue: "rouge" }])).toBe(PALETTES[3]);
  });
  it("ne reconnaît rien si l'ordre, le nombre ou une teinte diffère", () => {
    expect(paletteOf([{ label: "Non", hue: "rouge" }, { label: "Oui", hue: "vert" }])).toBeUndefined();
    expect(paletteOf([{ label: "Oui", hue: "vert" }])).toBeUndefined();
    expect(paletteOf([{ label: "Oui", hue: "vert" }, { label: "Non", hue: "rouge" }, { label: "?", hue: "bleu" }])).toBeUndefined();
    expect(paletteOf([{ label: "Oui", hue: "vert" }, { label: "Non", hue: "rose" }])).toBeUndefined();
    expect(paletteOf([{ label: "Oui", hue: "vert,rouge" }])).toBeUndefined();
  });
});

describe("unusedHue", () => {
  it("donne la première teinte libre", () => {
    expect(unusedHue([])).toBe("rouge");
    expect(unusedHue(PALETTES[0].options)).toBe("framboise");
    expect(unusedHue([{ label: "", hue: "rouge" }, { label: "", hue: "framboise" }])).toBe("rose");
  });
});
