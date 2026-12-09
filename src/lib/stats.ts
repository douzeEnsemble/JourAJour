import type { Calendar, NumberCalendar, PaletteCalendar } from "./calendars";
import { monthDays, yearMonths } from "./dates";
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

/**
 * Intensité (1 à 4) d'un chiffre dans les vues d'ensemble, par rapport à une référence :
 * 4 dès la référence atteinte, 1 pour un jour saisi à 0.
 */
export function numberLevel(value: number, reference: number): number {
  // value < reference ici, donc reference > 0 : pas de division par zéro.
  return value >= reference ? 4 : Math.max(1, Math.ceil((value / reference) * 4));
}

/**
 * Référence des intensités : l'objectif s'il y en a un, sinon le plus grand chiffre saisi sur ces jours
 * (0 pour un calendrier en couleurs, qui n'a pas d'intensité).
 */
export function levelReference(calendar: Calendar, entries: Entries, days: string[]): number {
  if (calendar.kind === "palette") return 0;
  return calendar.goal ?? Math.max(0, ...days.map((day) => (entries[calendar.id]?.[day]?.value as number | undefined) ?? 0));
}

/** Référence des intensités sur toute une année : la même pour la vue mois, la vue année et « Aujourd'hui ». */
export function yearReference(calendar: Calendar, entries: Entries, year: number): number {
  return levelReference(calendar, entries, yearMonths(year).flatMap(monthDays));
}

/** Nombre de jours saisis parmi `days`. */
export function filledCount(calendarId: string, entries: Entries, days: string[]): number {
  return days.filter((day) => entries[calendarId]?.[day] !== undefined).length;
}
