import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { APPEARANCE_KEY, applyAppearance, loadAppearance, saveAppearance, type Appearance } from "./appearance";

const DEFAULT: Appearance = { theme: "auto", largeText: false, highContrast: false, reduceMotion: false };
const ALL: Appearance = { theme: "dark", largeText: true, highContrast: true, reduceMotion: true };

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("apparence", () => {
  it("part des réglages par défaut", () => {
    expect(loadAppearance(localStorage)).toEqual(DEFAULT);
  });

  it.each(["illisible", "null", '{"theme":"rose","largeText":"oui","highContrast":1,"reduceMotion":"true"}'])("ignore un contenu invalide : %s", (raw) => {
    localStorage.setItem(APPEARANCE_KEY, raw);
    expect(loadAppearance(localStorage)).toEqual(DEFAULT);
  });

  it.each(["light", "dark"] as const)("relit ce qui a été enregistré (%s)", (theme) => {
    expect(saveAppearance(localStorage, { ...ALL, theme })).toBe(true);
    expect(localStorage.getItem("jourajour.appearance.v1")).toContain(theme);
    expect(loadAppearance(localStorage)).toEqual({ ...ALL, theme });
  });

  it("supporte un stockage refusé", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("refusé");
    });
    expect(saveAppearance(localStorage, ALL)).toBe(false);
  });

  it("pose puis retire les attributs", () => {
    const root = document.createElement("div");
    applyAppearance(root, ALL);
    expect(root.getAttribute("data-theme")).toBe("dark");
    expect(root.getAttributeNames().sort()).toEqual(["data-high-contrast", "data-large-text", "data-reduce-motion", "data-theme"]);
    applyAppearance(root, DEFAULT);
    expect(root.getAttributeNames()).toEqual([]);
  });
});
