import { describe, expect, it } from "vitest";
import {
  WEEKDAY_INITIALS,
  addDays,
  dayNumber,
  formatDayLong,
  formatDayTitle,
  formatMonth,
  formatMonthName,
  isValidIsoDay,
  monthGrid,
  monthIndex,
  monthOf,
  shiftMonth,
  yearMonths,
  toIsoDay,
  weekOf,
} from "./dates";

describe("toIsoDay", () => {
  it("écrit le jour local avec des zéros", () => {
    expect(toIsoDay(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
    expect(toIsoDay(new Date(2026, 11, 25))).toBe("2026-12-25");
  });
});

describe("isValidIsoDay", () => {
  it("accepte un vrai jour", () => {
    expect(isValidIsoDay("2026-02-28")).toBe(true);
    expect(isValidIsoDay("2024-02-29")).toBe(true);
  });
  it("refuse un jour inexistant, un mauvais format ou un autre type", () => {
    expect(isValidIsoDay("2026-02-29")).toBe(false);
    expect(isValidIsoDay("2026-13-01")).toBe(false);
    expect(isValidIsoDay("2026-1-01")).toBe(false);
    expect(isValidIsoDay("x2026-01-01")).toBe(false);
    expect(isValidIsoDay("2026-01-01x")).toBe(false);
    expect(isValidIsoDay(20260101)).toBe(false);
    expect(isValidIsoDay(["2026-01-01"])).toBe(false);
  });
});

describe("addDays", () => {
  it("avance et recule en changeant de mois et d'année", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDays("2026-03-29", 1)).toBe("2026-03-30");
  });
});

describe("weekOf", () => {
  it("part du lundi, même un dimanche", () => {
    expect(weekOf("2026-12-02")).toEqual([
      "2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06",
    ]);
    expect(weekOf("2026-12-06")[0]).toBe("2026-11-30");
    expect(weekOf("2026-11-30")[0]).toBe("2026-11-30");
  });
});

describe("mois", () => {
  it("monthOf lit l'année et le mois", () => {
    expect(monthOf("2026-11-14")).toEqual({ year: 2026, month: 11 });
  });
  it("shiftMonth passe l'année dans les deux sens", () => {
    expect(shiftMonth({ year: 2026, month: 12 }, 1)).toEqual({ year: 2027, month: 1 });
    expect(shiftMonth({ year: 2026, month: 1 }, -1)).toEqual({ year: 2025, month: 12 });
  });
  it("monthGrid commence au lundi avec des cases vides", () => {
    const grid = monthGrid({ year: 2026, month: 11 });
    expect(grid.slice(0, 7)).toEqual([null, null, null, null, null, null, "2026-11-01"]);
    expect(grid).toHaveLength(36);
    expect(grid[35]).toBe("2026-11-30");
    expect(monthGrid({ year: 2027, month: 2 })).toHaveLength(28);
    expect(monthGrid({ year: 2027, month: 2 })[0]).toBe("2027-02-01");
  });
});

describe("formats", () => {
  it("écrit le jour et le mois en français", () => {
    expect(formatDayLong("2026-11-14")).toBe("samedi 14 novembre");
    expect(formatDayTitle("2026-11-14")).toBe("Samedi 14 novembre");
    expect(formatMonth({ year: 2026, month: 11 })).toBe("novembre 2026");
    expect(dayNumber("2026-11-04")).toBe(4);
    expect(WEEKDAY_INITIALS).toEqual(["L", "M", "M", "J", "V", "S", "D"]);
  });

  it("monthIndex range les mois dans l'ordre, d'une année à l'autre", () => {
    expect(monthIndex({ year: 2026, month: 12 })).toBe(2026 * 12 + 12);
    expect(monthIndex({ year: 2026, month: 12 }) < monthIndex({ year: 2027, month: 1 })).toBe(true);
  });

  it("yearMonths donne les douze mois", () => {
    expect(yearMonths(2027)).toEqual(Array.from({ length: 12 }, (_, i) => ({ year: 2027, month: i + 1 })));
  });

  it("formatMonthName donne le nom du mois seul", () => {
    expect(formatMonthName({ year: 2026, month: 3 })).toBe("mars");
    expect(formatMonthName({ year: 2026, month: 12 })).toBe("décembre");
  });
});
