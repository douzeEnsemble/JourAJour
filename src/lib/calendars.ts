import type { Decimals } from "./amount";
import { parseAmount } from "./amount";
import { isHueId } from "./hues";
import type { LegendEntry } from "./palettes";

export const MAX_NAME_LENGTH = 40;
export const MAX_UNIT_LENGTH = 15;
export const MAX_LABEL_LENGTH = 20;
export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 8;

export interface PaletteOption {
  id: string;
  label: string;
  hue: string;
}

interface CalendarBase {
  id: string;
  name: string;
  hue: string;
  createdAt: string;
}

/** Une valeur chiffrée par jour (verres d'eau, heures de sommeil, pas…). */
export interface NumberCalendar extends CalendarBase {
  kind: "number";
  unit: string;
  decimals: Decimals;
  /** Objectif quotidien, ou `null`. */
  goal: number | null;
  /** Objectif « au plus » (moins, c'est mieux : cigarettes, cafés…) plutôt que « au moins ». */
  atMost: boolean;
}

/** Une couleur par jour, prise dans la légende du calendrier (humeur…). */
export interface PaletteCalendar extends CalendarBase {
  kind: "palette";
  options: PaletteOption[];
}

export type Calendar = NumberCalendar | PaletteCalendar;

/** Ce que saisit le formulaire de création, avant validation. */
export interface CalendarDraft {
  name: string;
  hue: string;
  kind: Calendar["kind"];
  unit: string;
  decimals: Decimals;
  goal: string;
  atMost: boolean;
  options: LegendEntry[];
}

export const DEFAULT_DRAFT: CalendarDraft = {
  name: "",
  hue: "bleu",
  kind: "number",
  unit: "",
  decimals: 0,
  goal: "",
  atMost: false,
  options: [
    { label: "Super", hue: "vert" },
    { label: "Bien", hue: "vert-clair" },
    { label: "Bof", hue: "orange" },
    { label: "Mauvais", hue: "rouge" },
  ],
};

/** Premier problème du brouillon, ou `null` s'il peut devenir un calendrier. */
export function draftError(draft: CalendarDraft): string | null {
  if (draft.name.trim() === "") return "Donnez un nom au calendrier.";
  if (draft.kind === "number") {
    return draft.goal.trim() !== "" && parseAmount(draft.goal, draft.decimals) === null
      ? "L'objectif doit être un nombre positif."
      : null;
  }
  return draft.options.some((option) => option.label.trim() === "") ? "Chaque couleur a besoin d'un nom." : null;
}

/** Le brouillon qui remplit le formulaire de modification d'un calendrier. */
export function draftOf(calendar: Calendar): CalendarDraft {
  const base = { ...DEFAULT_DRAFT, name: calendar.name, hue: calendar.hue, kind: calendar.kind };
  if (calendar.kind === "number") {
    const goal = calendar.goal === null ? "" : String(calendar.goal).replace(".", ",");
    return { ...base, unit: calendar.unit, decimals: calendar.decimals, goal, atMost: calendar.atMost };
  }
  return { ...base, options: calendar.options.map((option) => ({ ...option })) };
}

/**
 * Construit le calendrier d'un brouillon valide (voir `draftError`). Une
 * couleur de légende déjà enregistrée garde son identifiant : les jours qui
 * la portent la gardent aussi.
 */
export function buildCalendar(draft: CalendarDraft, newId: () => string, createdAt: string, id = newId()): Calendar {
  const base = { id, name: draft.name.trim(), hue: draft.hue, createdAt };
  if (draft.kind === "number") {
    return {
      ...base,
      kind: "number",
      unit: draft.unit.trim(),
      decimals: draft.decimals,
      goal: parseAmount(draft.goal, draft.decimals),
      atMost: draft.atMost,
    };
  }
  return {
    ...base,
    kind: "palette",
    options: draft.options.map((option) => ({ id: option.id ?? newId(), label: option.label.trim(), hue: option.hue })),
  };
}

/** Déplace le calendrier `id` de `delta` places (−1 : vers le haut), sans sortir de la liste. */
export function moveCalendar(calendars: readonly Calendar[], id: string, delta: number): Calendar[] {
  const from = calendars.findIndex((calendar) => calendar.id === id);
  // `splice` ramène d'elle-même un indice trop grand à la fin ; un indice négatif compterait depuis la fin.
  const to = Math.max(from + delta, 0);
  const next = calendars.filter((calendar) => calendar.id !== id);
  next.splice(to, 0, calendars[from]);
  return next;
}

/** Applique un brouillon à un calendrier existant : même identifiant, même date de création, même type. */
export function updateCalendar(calendar: Calendar, draft: CalendarDraft, newId: () => string): Calendar {
  return buildCalendar({ ...draft, kind: calendar.kind }, newId, calendar.createdAt, calendar.id);
}

const isText = (value: unknown, max: number): value is string => typeof value === "string" && value.length <= max;
const isRecord = (value: unknown): value is Record<string, unknown> => value instanceof Object;

function sanitizeOption(raw: unknown): PaletteOption | null {
  if (!isRecord(raw) || !isText(raw.id, 64) || !isText(raw.label, MAX_LABEL_LENGTH) || !isHueId(raw.hue)) return null;
  return { id: raw.id, label: raw.label, hue: raw.hue };
}

/**
 * Revalide un calendrier lu dans le stockage (ou plus tard importé, synchronisé) :
 * ces données ne sont pas forcément passées par le formulaire. `null` si invalide.
 */
export function sanitizeCalendar(raw: unknown): Calendar | null {
  if (!isRecord(raw) || !isText(raw.id, 64) || !isText(raw.name, MAX_NAME_LENGTH) || raw.name === "") return null;
  if (!isHueId(raw.hue) || typeof raw.createdAt !== "string") return null;
  const base = { id: raw.id, name: raw.name, hue: raw.hue, createdAt: raw.createdAt };
  if (raw.kind === "number") {
    if (!isText(raw.unit, MAX_UNIT_LENGTH) || ![0, 1, 2].includes(raw.decimals as number)) return null;
    const goal = Number.isFinite(raw.goal) && (raw.goal as number) >= 0 ? (raw.goal as number) : null;
    // Absent des données d'avant ce réglage : objectif « au moins ».
    return { ...base, kind: "number", unit: raw.unit, decimals: raw.decimals as Decimals, goal, atMost: raw.atMost === true };
  }
  if (raw.kind !== "palette" || !Array.isArray(raw.options)) return null;
  const options = raw.options.map(sanitizeOption);
  if (options.length < MIN_OPTIONS || options.length > MAX_OPTIONS || options.includes(null)) return null;
  return { ...base, kind: "palette", options: options as PaletteOption[] };
}
