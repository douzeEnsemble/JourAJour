import type { NumberCalendar, PaletteCalendar } from "./calendars";
import type { Entries } from "./entries";

export interface NumberStats {
  /** Jours saisis. */
  count: number;
  total: number;
  /** Moyenne des jours saisis, ou `null` sans saisie. */
  average: number | null;
  /** Jours où l'objectif est atteint, ou `null` sans objectif. */
  goalDays: number | null;
}

export function numberStats(calendar: NumberCalendar, entries: Entries, days: string[]): NumberStats {
  const values = days.flatMap((day) => {
    const entry = entries[calendar.id]?.[day];
    return entry ? [entry.value as number] : [];
  });
  const total = values.reduce((sum, value) => sum + value, 0);
  const goal = calendar.goal;
  return {
    count: values.length,
    total,
    average: values.length > 0 ? total / values.length : null,
    goalDays: goal === null ? null : values.filter((value) => value >= goal).length,
  };
}

/** Nombre de jours par couleur de la légende, dans l'ordre de la légende. */
export function paletteCounts(calendar: PaletteCalendar, entries: Entries, days: string[]): number[] {
  return calendar.options.map((option) => days.filter((day) => entries[calendar.id]?.[day]?.value === option.id).length);
}
