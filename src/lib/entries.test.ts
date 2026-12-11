import { describe, expect, it } from "vitest";
import type { Calendar } from "./calendars";
import { clearEntry, countDaysOutside, getEntry, recentValues, sanitizeEntries, setEntry } from "./entries";

const water: Calendar = { id: "eau", name: "Eau", createdAt: "2026-12-01", kind: "number", unit: "", decimals: 0, step: 1, goal: null, atMost: false, scale: null };
const mood: Calendar = {
  id: "humeur",
  name: "Humeur",
  createdAt: "2026-12-01",
  kind: "palette",
  options: [
    { id: "bien", label: "Bien", hue: "vert" },
    { id: "bof", label: "Bof", hue: "orange" },
  ],
};

describe("saisies", () => {
  it("pose, relit et efface sans muter l'original", () => {
    const empty = {};
    const one = setEntry(empty, "eau", "2026-12-01", { value: 6 });
    const two = setEntry(one, "eau", "2026-12-02", { value: 3, note: "chaud" });
    expect(empty).toEqual({});
    expect(one).toEqual({ eau: { "2026-12-01": { value: 6 } } });
    expect(getEntry(two, "eau", "2026-12-02")).toEqual({ value: 3, note: "chaud" });
    expect(getEntry(two, "autre", "2026-12-02")).toBeUndefined();
    const cleared = clearEntry(two, "eau", "2026-12-01");
    expect(cleared).toEqual({ eau: { "2026-12-02": { value: 3, note: "chaud" } } });
    expect(two.eau["2026-12-01"]).toEqual({ value: 6 });
  });
});

describe("sanitizeEntries", () => {
  it("garde les saisies valides et jette le reste", () => {
    const raw = {
      eau: {
        "2026-12-01": { value: 6, note: "ok" },
        "2026-12-02": { value: 0, note: "" },
        "2026-12-03": { value: -1 },
        "2026-12-04": { value: "6" },
        "2026-12-05": { value: Infinity },
        "2026-12-06": null,
        "2026-12-07": { value: 2, note: "x".repeat(201) },
        "2026-12-08": { value: 2, note: "x".repeat(200) },
        "2026-12-09": { value: 2, note: 5 },
        "2026-12-10": 7,
        "2026-02-30": { value: 1 },
      },
      humeur: { "2026-12-01": { value: "bien" }, "2026-12-02": { value: "super" } },
      perdu: { "2026-12-01": { value: 1 } },
    };
    expect(sanitizeEntries(raw, [water, mood])).toEqual({
      eau: {
        "2026-12-01": { value: 6, note: "ok" },
        "2026-12-02": { value: 0 },
        "2026-12-07": { value: 2 },
        "2026-12-08": { value: 2, note: "x".repeat(200) },
        "2026-12-09": { value: 2 },
      },
      humeur: { "2026-12-01": { value: "bien" } },
    });
  });
  it("ignore une source qui n'est pas un objet", () => {
    expect(sanitizeEntries(null, [water])).toEqual({});
    expect(sanitizeEntries("x", [water])).toEqual({});
    expect(sanitizeEntries({ eau: null }, [water])).toEqual({});
    expect(sanitizeEntries({ eau: 3 }, [water])).toEqual({});
  });
});

describe("countDaysOutside", () => {
  it("compte les jours dont la valeur n'est plus gardée", () => {
    const entries = { humeur: { "2026-12-01": { value: "bien" }, "2026-12-02": { value: "bof" }, "2026-12-03": { value: "bof" } } };
    expect(countDaysOutside(entries, "humeur", ["bien", "bof"])).toBe(0);
    expect(countDaysOutside(entries, "humeur", ["bien"])).toBe(2);
    expect(countDaysOutside(entries, "humeur", [])).toBe(3);
    expect(countDaysOutside(entries, "autre", [])).toBe(0);
  });
});

describe("recentValues", () => {
  const entries = {
    eau: { "2026-12-01": { value: 6 }, "2026-12-02": { value: 3 }, "2026-12-03": { value: 6 }, "2026-12-04": { value: 8 }, "2026-11-30": { value: 1 } },
    humeur: { "2026-12-01": { value: "bien" } },
  };
  it("les valeurs les plus récentes, sans doublon, triées", () => {
    expect(recentValues(entries, "eau", 3)).toEqual([3, 6, 8]);
  });
  it("s'arrête à la limite en gardant les plus récentes", () => {
    expect(recentValues(entries, "eau", 2)).toEqual([6, 8]);
    expect(recentValues(entries, "eau", 1)).toEqual([8]);
  });
  it("moins de valeurs que la limite, calendrier inconnu ou en couleurs", () => {
    expect(recentValues(entries, "eau", 10)).toEqual([1, 3, 6, 8]);
    expect(recentValues(entries, "inconnu", 5)).toEqual([]);
    expect(recentValues(entries, "humeur", 5)).toEqual([]);
  });
});
