import { describe, expect, it } from "vitest";
import { HUES, NEUTRAL_HUE, hueOf, isHueId } from "./hues";

// Contraste WCAG 2 entre deux couleurs « #rrggbb ».
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

describe("hues", () => {
  it("liste vingt-deux teintes nommées", () => {
    expect(HUES.map((h) => `${h.id}:${h.label}:${h.color}:${h.ink}`)).toEqual([
      "rouge:Rouge:#c62828:#ffffff",
      "framboise:Framboise:#ad1457:#ffffff",
      "rose:Rose:#f06292:#171a2b",
      "corail:Corail:#ff8a65:#171a2b",
      "orange:Orange:#f08a3e:#171a2b",
      "ambre:Ambre:#ffb300:#171a2b",
      "jaune:Jaune:#f2c230:#171a2b",
      "olive:Olive:#736a12:#ffffff",
      "vert-clair:Vert clair:#9ccc65:#171a2b",
      "vert:Vert:#2e7d32:#ffffff",
      "menthe:Menthe:#4db6ac:#171a2b",
      "turquoise:Turquoise:#00767f:#ffffff",
      "bleu-ciel:Bleu ciel:#4fc3f7:#171a2b",
      "bleu:Bleu:#1e63c6:#ffffff",
      "indigo:Indigo:#3949ab:#ffffff",
      "lavande:Lavande:#b39ddb:#171a2b",
      "violet:Violet:#7b3fbf:#ffffff",
      "prune:Prune:#7b1f5a:#ffffff",
      "marron:Marron:#795548:#ffffff",
      "sable:Sable:#d7c4a3:#171a2b",
      "gris:Gris:#8a8fa3:#171a2b",
      "ardoise:Ardoise:#37474f:#ffffff",
    ]);
  });
  it.each(HUES.map((h) => [h.label, h] as const))("%s : texte lisible (4,5:1)", (_, hue) => {
    expect(contrast(hue.color, hue.ink)).toBeGreaterThanOrEqual(4.5);
  });
  it("hueOf retrouve une teinte, sinon la première", () => {
    expect(hueOf("bleu").color).toBe("#1e63c6");
    expect(hueOf("inconnue")).toBe(HUES[0]);
  });
  it("isHueId ne reconnaît que les identifiants connus", () => {
    expect(isHueId("jaune")).toBe(true);
    expect(isHueId("Jaune")).toBe(false);
    expect(isHueId(3)).toBe(false);
  });
});

describe("NEUTRAL_HUE", () => {
  it("est l'ardoise, une teinte qui existe", () => {
    expect(NEUTRAL_HUE).toBe("ardoise");
    expect(isHueId(NEUTRAL_HUE)).toBe(true);
  });
});
