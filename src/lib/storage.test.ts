import { beforeEach, describe, expect, it, vi } from "vitest";
import { STORAGE_KEY, loadState, saveState } from "./storage";

const water = { id: "eau", name: "Eau", hue: "bleu", createdAt: "2026-12-01", kind: "number", unit: "", decimals: 0, goal: null, atMost: false, scale: null };

beforeEach(() => localStorage.clear());

describe("storage", () => {
  it("utilise une clé versionnée", () => {
    expect(STORAGE_KEY).toBe("jourajour.v1");
  });
  it("part d'un état vide", () => {
    expect(loadState(localStorage)).toEqual({ calendars: [], entries: {} });
  });
  it("enregistre puis relit", () => {
    const state = { calendars: [water as never], entries: { eau: { "2026-12-01": { value: 3 } } } };
    expect(saveState(localStorage, state)).toBe(true);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual(state);
    expect(loadState(localStorage)).toEqual(state);
  });
  it("écarte les calendriers invalides et leurs saisies", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ calendars: [water, { id: "x" }], entries: { x: { "2026-12-01": { value: 1 } } } }));
    expect(loadState(localStorage)).toEqual({ calendars: [water], entries: {} });
  });
  it("résiste à un contenu corrompu ou mal formé", () => {
    localStorage.setItem(STORAGE_KEY, "{pas du json");
    expect(loadState(localStorage)).toEqual({ calendars: [], entries: {} });
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ calendars: "x" }));
    expect(loadState(localStorage)).toEqual({ calendars: [], entries: {} });
    localStorage.setItem(STORAGE_KEY, "null");
    expect(loadState(localStorage)).toEqual({ calendars: [], entries: {} });
  });
  it("signale un enregistrement impossible sans lever", () => {
    const storage = { setItem: vi.fn(() => { throw new Error("plein"); }) } as unknown as Storage;
    expect(saveState(storage, { calendars: [], entries: {} })).toBe(false);
  });
});
