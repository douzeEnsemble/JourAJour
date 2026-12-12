import { sanitizeCalendar, type Calendar } from "./calendars";
import { sanitizeEntries, type Entries } from "./entries";

export const STORAGE_KEY = "jourajour.v1";

export interface AppState {
  calendars: Calendar[];
  entries: Entries;
}

/**
 * Relit l'état enregistré, revalidé champ par champ : un stockage corrompu ou
 * modifié à la main donne un état vide plutôt qu'un plantage.
 */
export function loadState(storage: Storage): AppState {
  try {
    const raw = JSON.parse(storage.getItem(STORAGE_KEY) ?? "{}") as { calendars?: unknown; entries?: unknown };
    // `flat` : un tableau donne ses éléments, toute autre valeur un seul élément, rejeté par `sanitizeCalendar`.
    const calendars = [raw.calendars].flat().map(sanitizeCalendar).filter((calendar) => calendar !== null);
    return { calendars, entries: sanitizeEntries(raw.entries, calendars) };
  } catch {
    return { calendars: [], entries: {} };
  }
}

/** Enregistre l'état ; un stockage plein ou interdit n'empêche pas de continuer. */
export function saveState(storage: Storage, state: AppState): boolean {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export const PREFS_KEY = "jourajour.prefs.v1";

/** Préférences d'affichage, propres à l'appareil (jamais synchronisées avec les calendriers). */
export interface Prefs {
  /** Vue « Tous les calendriers » : écrire la valeur dans chaque repère. */
  showValues: boolean;
  /** L'indice « Glissez pour changer de jour » a servi : on ne le montre plus. */
  swiped: boolean;
}

/** Relit les préférences ; tout ce qui manque ou n'est pas valide retombe sur la valeur par défaut. */
export function loadPrefs(storage: Storage): Prefs {
  try {
    const raw = JSON.parse(storage.getItem(PREFS_KEY) ?? "{}") as { showValues?: unknown; swiped?: unknown };
    return { showValues: raw.showValues === true, swiped: raw.swiped === true };
  } catch {
    return { showValues: false, swiped: false };
  }
}

/** Enregistre les préférences ; un stockage plein ou interdit n'empêche pas de continuer. */
export function savePrefs(storage: Storage, prefs: Prefs): boolean {
  try {
    storage.setItem(PREFS_KEY, JSON.stringify(prefs));
    return true;
  } catch {
    return false;
  }
}
