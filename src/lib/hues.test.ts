import { describe, expect, it } from "vitest";
import { HUES, hueOf, isHueId } from "./hues";

describe("hues", () => {
  it("liste huit teintes nommées", () => {
    expect(HUES.map((h) => `${h.id}:${h.label}:${h.color}:${h.ink}`)).toEqual([
      "vert:Vert:#2e7d32:#ffffff",
      "vert-clair:Vert clair:#9ccc65:#171a2b",
      "jaune:Jaune:#f2c230:#171a2b",
      "orange:Orange:#f08a3e:#171a2b",
      "rouge:Rouge:#c62828:#ffffff",
      "bleu:Bleu:#1e63c6:#ffffff",
      "violet:Violet:#7b3fbf:#ffffff",
      "gris:Gris:#8a8fa3:#171a2b",
    ]);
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
