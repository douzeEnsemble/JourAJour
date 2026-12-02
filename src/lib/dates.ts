// Jours manipulés en chaînes ISO locales (« 2026-12-02 »), jamais en `Date`
// stockées : une case de calendrier ne dépend ni du fuseau ni de l'heure.

const pad = (n: number) => String(n).padStart(2, "0");

/** Jour local d'une date, au format ISO. */
export function toIsoDay(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function parseIsoDay(day: string): Date {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date);
}

/** Vrai pour un jour ISO qui existe au calendrier (refuse « 2026-02-30 »). */
export function isValidIsoDay(value: unknown): value is string {
  // L'aller-retour suffit à vérifier le format : `toIsoDay` écrit toujours AAAA-MM-JJ.
  return typeof value === "string" && toIsoDay(parseIsoDay(value)) === value;
}

export function addDays(day: string, count: number): string {
  const date = parseIsoDay(day);
  date.setDate(date.getDate() + count);
  return toIsoDay(date);
}

/** Les sept jours, du lundi au dimanche, de la semaine qui contient `day`. */
export function weekOf(day: string): string[] {
  const monday = addDays(day, -((parseIsoDay(day).getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export interface YearMonth {
  year: number;
  /** 1 à 12. */
  month: number;
}

export function monthOf(day: string): YearMonth {
  return { year: Number(day.slice(0, 4)), month: Number(day.slice(5, 7)) };
}

export function shiftMonth({ year, month }: YearMonth, delta: number): YearMonth {
  const date = new Date(year, month - 1 + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() + 1 };
}

/** Les jours du mois, du 1er au dernier. */
export function monthDays({ year, month }: YearMonth): string[] {
  const length = new Date(year, month, 0).getDate();
  return Array.from({ length }, (_, i) => `${year}-${pad(month)}-${pad(i + 1)}`);
}

/** Cases d'un mois, semaines du lundi : `null` pour les cases vides avant le 1er. */
export function monthGrid(month: YearMonth): (string | null)[] {
  const lead = (new Date(month.year, month.month - 1, 1).getDay() + 6) % 7;
  return [...Array<null>(lead).fill(null), ...monthDays(month)];
}

export const WEEKDAY_INITIALS = ["L", "M", "M", "J", "V", "S", "D"];

/** « samedi 14 novembre ». */
export function formatDayLong(day: string): string {
  return parseIsoDay(day).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
}

/** « Samedi 14 novembre », pour un titre. */
export function formatDayTitle(day: string): string {
  const text = formatDayLong(day);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Rang d'un mois, pour comparer deux mois (`monthIndex(a) < monthIndex(b)`). */
export function monthIndex({ year, month }: YearMonth): number {
  return year * 12 + month;
}

/** Les douze mois d'une année. */
export function yearMonths(year: number): YearMonth[] {
  return Array.from({ length: 12 }, (_, i) => ({ year, month: i + 1 }));
}

/** « novembre ». */
export function formatMonthName({ year, month }: YearMonth): string {
  return new Date(year, month - 1, 1).toLocaleDateString("fr-FR", { month: "long" });
}

/** « novembre 2026 ». */
export function formatMonth({ year, month }: YearMonth): string {
  return new Date(year, month - 1, 1).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
}

export function dayNumber(day: string): number {
  return Number(day.slice(8));
}
