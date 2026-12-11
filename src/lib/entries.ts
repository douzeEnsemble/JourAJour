import type { Calendar } from "./calendars";
import { isValidIsoDay } from "./dates";

export const MAX_NOTE_LENGTH = 200;

/** Valeur d'un jour : un nombre (calendrier chiffré) ou l'identifiant d'une couleur de la légende. */
export interface Entry {
  value: number | string;
  note?: string;
}

/** Saisies par calendrier puis par jour ISO. */
export type Entries = Record<string, Record<string, Entry>>;

export function getEntry(entries: Entries, calendarId: string, day: string): Entry | undefined {
  return entries[calendarId]?.[day];
}

export function setEntry(entries: Entries, calendarId: string, day: string, entry: Entry): Entries {
  return { ...entries, [calendarId]: { ...entries[calendarId], [day]: entry } };
}

export function clearEntry(entries: Entries, calendarId: string, day: string): Entries {
  const days = { ...entries[calendarId] };
  delete days[day];
  return { ...entries, [calendarId]: days };
}

function isValueFor(calendar: Calendar, value: unknown): boolean {
  if (calendar.kind === "number") return Number.isFinite(value) && (value as number) >= 0;
  return calendar.options.some((option) => option.id === value);
}

/** Revalide les saisies lues : jours réels, valeurs conformes au type du calendrier, note bornée. */
export function sanitizeEntries(raw: unknown, calendars: Calendar[]): Entries {
  const source = (raw ?? {}) as Record<string, unknown>;
  const result: Entries = {};
  for (const calendar of calendars) {
    const days = source[calendar.id];
    if (typeof days !== "object" || days === null) continue;
    const kept: Record<string, Entry> = {};
    for (const [day, entry] of Object.entries(days)) {
      // Une valeur primitive n'a pas de champ `value` : `isValueFor` l'écarte.
      if (!isValidIsoDay(day) || entry === null) continue;
      const { value, note } = entry as Record<string, unknown>;
      if (!isValueFor(calendar, value)) continue;
      kept[day] =
        typeof note === "string" && note !== "" && note.length <= MAX_NOTE_LENGTH
          ? { value: value as Entry["value"], note }
          : { value: value as Entry["value"] };
    }
    result[calendar.id] = kept;
  }
  return result;
}

/** Nombre de jours d'un calendrier dont la valeur n'est pas dans `kept` (couleurs retirées de la légende). */
export function countDaysOutside(entries: Entries, calendarId: string, kept: readonly unknown[]): number {
  return Object.values(entries[calendarId] ?? {}).filter((entry) => !kept.includes(entry.value)).length;
}

/** Les `limit` valeurs chiffrées saisies le plus récemment pour un calendrier, sans doublon, de la plus petite à la plus grande. */
export function recentValues(entries: Entries, calendarId: string, limit: number): number[] {
  const days = entries[calendarId] ?? {};
  const seen = new Set<number>();
  for (const day of Object.keys(days).sort().reverse()) {
    const { value } = days[day];
    if (typeof value === "number") seen.add(value);
    if (seen.size === limit) break;
  }
  return [...seen].sort((a, b) => a - b);
}
