import type { Decimals } from "./amount";
import { parseAmount } from "./amount";
import { isHueId } from "./hues";
import { paletteOf, type ColorScale, type LegendEntry } from "./palettes";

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
  /** Couleurs selon la valeur, d'après une palette, ou `null` : la teinte du calendrier, plus ou moins soutenue. */
  scale: ColorScale | null;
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
  /** Palette des couleurs selon la valeur, ou `""` pour aucune. */
  scale: string;
  scaleMin: string;
  scaleMax: string;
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
  scale: "",
  scaleMin: "",
  scaleMax: "",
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
    if (draft.goal.trim() !== "" && parseAmount(draft.goal, draft.decimals) === null) return "L'objectif doit être un nombre positif.";
    if (draft.scale === "") return null;
    const min = parseAmount(draft.scaleMin, draft.decimals);
    const max = parseAmount(draft.scaleMax, draft.decimals);
    if (min === null || max === null) return "Donnez un minimum et un maximum aux couleurs (nombres positifs).";
    return max > min ? null : "Le maximum des couleurs doit dépasser le minimum.";
  }
  return draft.options.some((option) => option.label.trim() === "") ? "Chaque couleur a besoin d'un nom." : null;
}

/** Un nombre tel qu'on le retape dans le formulaire (virgule décimale). */
const amountText = (value: number) => String(value).replace(".", ",");

/** Le brouillon qui remplit le formulaire de modification d'un calendrier. */
export function draftOf(calendar: Calendar): CalendarDraft {
  const base = { ...DEFAULT_DRAFT, name: calendar.name, hue: calendar.hue, kind: calendar.kind };
  if (calendar.kind === "number") {
    const { goal, scale } = calendar;
    return {
      ...base,
      unit: calendar.unit,
      decimals: calendar.decimals,
      goal: goal === null ? "" : amountText(goal),
      atMost: calendar.atMost,
      ...(scale && { scale: scale.palette, scaleMin: amountText(scale.min), scaleMax: amountText(scale.max) }),
    };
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
      scale:
        draft.scale === ""
          ? null
          : { palette: draft.scale, min: parseAmount(draft.scaleMin, draft.decimals)!, max: parseAmount(draft.scaleMax, draft.decimals)! },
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
const isAmount = (value: unknown): value is number => Number.isFinite(value) && (value as number) >= 0;

function sanitizeScale(raw: unknown): ColorScale | null {
  if (!isRecord(raw) || !paletteOf(raw.palette) || !isAmount(raw.min) || !isAmount(raw.max) || raw.max <= raw.min) return null;
  return { palette: raw.palette as string, min: raw.min, max: raw.max };
}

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
    const goal = isAmount(raw.goal) ? raw.goal : null;
    // Absents des données d'avant ces réglages : objectif « au moins », teinte du calendrier.
    return {
      ...base,
      kind: "number",
      unit: raw.unit,
      decimals: raw.decimals as Decimals,
      goal,
      atMost: raw.atMost === true,
      scale: sanitizeScale(raw.scale),
    };
  }
  if (raw.kind !== "palette" || !Array.isArray(raw.options)) return null;
  const options = raw.options.map(sanitizeOption);
  if (options.length < MIN_OPTIONS || options.length > MAX_OPTIONS || options.includes(null)) return null;
  return { ...base, kind: "palette", options: options as PaletteOption[] };
}
