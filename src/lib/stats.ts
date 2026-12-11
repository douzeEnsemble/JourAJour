import type { Calendar, NumberCalendar, PaletteCalendar } from "./calendars";
import { monthDays, yearMonths } from "./dates";
import { NEUTRAL_HUE } from "./hues";
import { paletteOf, scaleHue } from "./palettes";
import type { Entries, Entry } from "./entries";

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
    goalDays: goal === null ? null : values.filter((value) => meetsGoal(goal, calendar.atMost, value)).length,
  };
}

/** Nombre de jours par couleur de la légende, dans l'ordre de la légende. */
export function paletteCounts(calendar: PaletteCalendar, entries: Entries, days: string[]): number[] {
  return calendar.options.map((option) => days.filter((day) => entries[calendar.id]?.[day]?.value === option.id).length);
}

/** Le chiffre `value` respecte-t-il l'objectif : au moins l'objectif, ou au plus pour un objectif « au plus » ? */
export function meetsGoal(goal: number, atMost: boolean, value: number): boolean {
  return atMost ? value <= goal : value >= goal;
}

/**
 * Teinte et intensité (0 à 4) d'une carte : celles de la valeur du jour (un chiffre selon `numberLook`, la
 * couleur choisie dans la légende au palier plein), `NEUTRAL_HUE` au palier 0 tant que rien n'est saisi.
 */
export function valueLook(calendar: Calendar, entry: Entry | undefined, reference: LevelScale): { level: number; hue: string } {
  if (!entry) return { level: 0, hue: NEUTRAL_HUE };
  if (calendar.kind === "number") return numberLook(calendar, entry.value as number, reference);
  return { level: 4, hue: calendar.options.find((option) => option.id === entry.value)!.hue };
}

/** Les teintes qui représentent un calendrier dans une légende : sa légende de couleurs, la palette de son échelle, ou l'ardoise des chiffres sans échelle. */
export function legendHues(calendar: Calendar): readonly string[] {
  if (calendar.kind === "palette") return calendar.options.map((option) => option.hue);
  return calendar.scale ? paletteOf(calendar.scale.palette)!.hues : [NEUTRAL_HUE];
}

/**
 * Échelle des intensités d'un calendrier : `top` donne l'intensité pleine. Avec `limit` (objectif
 * « au plus »), un jour sous la limite reste au plus clair et la couleur fonce à mesure qu'on la dépasse.
 */
export interface LevelScale {
  limit: number | null;
  top: number;
}

/**
 * Intensité (1 à 4) d'un chiffre dans les vues d'ensemble : sans limite, 4 dès `top` atteint et 1 pour
 * un jour saisi à 0 ; avec une limite, 1 jusqu'à la limite, puis de 2 à 4 jusqu'à `top`.
 */
export function numberLevel(value: number, { limit, top }: LevelScale): number {
  // Sans limite, value < top ici, donc top > 0 ; au-delà d'une limite, top >= value > limit :
  // jamais de division par zéro.
  if (limit === null) return value >= top ? 4 : Math.max(1, Math.ceil((value / top) * 4));
  return value <= limit ? 1 : 1 + Math.ceil(((value - limit) / (top - limit)) * 3);
}

/** Le chiffre `value` atteint-il l'objectif du calendrier ? Toujours faux sans objectif. */
export function goalReached(calendar: NumberCalendar, value: number): boolean {
  return calendar.goal !== null && meetsGoal(calendar.goal, calendar.atMost, value);
}

/** Cette saisie atteint-elle l'objectif de son calendrier ? Faux sans saisie, pour un calendrier en couleurs ou sans objectif. */
export function entryReachesGoal(calendar: Calendar, entry: Entry | undefined): boolean {
  return calendar.kind === "number" && entry !== undefined && goalReached(calendar, entry.value as number);
}

/**
 * Couleur d'un chiffre : sur une échelle de palette, la teinte de sa tranche, pleine (palier 4) ;
 * sinon la teinte du calendrier, à l'intensité donnée par `numberLevel`.
 */
export function numberLook(calendar: NumberCalendar, value: number, reference: LevelScale): { level: number; hue: string } {
  if (calendar.scale) return { level: 4, hue: scaleHue(calendar.scale, value) };
  return { level: numberLevel(value, reference), hue: NEUTRAL_HUE };
}

/**
 * Échelle des intensités : l'objectif s'il y en a un (« au moins »), sinon le plus grand chiffre saisi sur
 * ces jours ; un objectif « au plus » devient la limite. Sans intensité pour un calendrier en couleurs.
 */
export function levelReference(calendar: Calendar, entries: Entries, days: string[]): LevelScale {
  if (calendar.kind === "palette") return { limit: null, top: 0 };
  const max = Math.max(0, ...days.map((day) => (entries[calendar.id]?.[day]?.value as number | undefined) ?? 0));
  return calendar.atMost ? { limit: calendar.goal, top: max } : { limit: null, top: calendar.goal ?? max };
}

/** Référence des intensités sur toute une année : la même pour la vue mois, la vue année et « Aujourd'hui ». */
export function yearReference(calendar: Calendar, entries: Entries, year: number): LevelScale {
  return levelReference(calendar, entries, yearMonths(year).flatMap(monthDays));
}

/** Nombre de jours saisis parmi `days`. */
export function filledCount(calendarId: string, entries: Entries, days: string[]): number {
  return days.filter((day) => entries[calendarId]?.[day] !== undefined).length;
}
