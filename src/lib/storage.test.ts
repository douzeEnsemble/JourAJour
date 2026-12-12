import { beforeEach, describe, expect, it, vi } from "vitest";
import { PREFS_KEY, STORAGE_KEY, loadPrefs, loadState, savePrefs, saveState } from "./storage";

const water = { id: "eau", name: "Eau", createdAt: "2026-12-01", kind: "number", unit: "", decimals: 0, step: 1, goal: null, atMost: false, scale: null };

beforeEach(() => localStorage.clear());

describe("storage", () => {
  it("relit l'indice « Glissez » vu, et seulement s'il vaut vrai", () => {
    localStorage.setItem(PREFS_KEY, '{"swiped":true}');
    expect(loadPrefs(localStorage)).toEqual({ showValues: false, swiped: true });
    for (const raw of ['{"swiped":"oui"}', '{"swiped":1}', '{"swiped":false}']) {
      localStorage.setItem(PREFS_KEY, raw);
      expect(loadPrefs(localStorage).swiped).toBe(false);
    }
  });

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

describe("préférences", () => {
  it("utilisent leur propre clé versionnée, masquent les valeurs au départ", () => {
    expect(PREFS_KEY).toBe("jourajour.prefs.v1");
    expect(loadPrefs(localStorage)).toEqual({ showValues: false, swiped: false });
  });
  it("enregistrent puis relisent", () => {
    expect(savePrefs(localStorage, { showValues: true, swiped: false })).toBe(true);
    expect(JSON.parse(localStorage.getItem(PREFS_KEY)!)).toEqual({ showValues: true, swiped: false });
    expect(loadPrefs(localStorage)).toEqual({ showValues: true, swiped: false });
  });
  it("ne mêlent pas les préférences à l'état", () => {
    savePrefs(localStorage, { showValues: true, swiped: false });
    expect(loadState(localStorage)).toEqual({ calendars: [], entries: {} });
  });
  it("retombent sur le défaut si le contenu est invalide", () => {
    for (const raw of ["{", "null", "[]", '{"showValues":"oui"}', '{"showValues":1}', '{"showValues":false}']) {
      localStorage.setItem(PREFS_KEY, raw);
      expect(loadPrefs(localStorage)).toEqual({ showValues: false, swiped: false });
    }
  });
  it("continuent si le stockage refuse l'écriture", () => {
    const refusing = { setItem: vi.fn(() => { throw new Error("plein"); }) } as unknown as Storage;
    expect(savePrefs(refusing, { showValues: true, swiped: false })).toBe(false);
  });
});
