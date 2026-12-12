export const APPEARANCE_KEY = "jourajour.appearance.v1";

export type Theme = "auto" | "light" | "dark";

/** Apparence propre à l'appareil : thème et trois réglages d'accessibilité indépendants. */
export interface Appearance {
  theme: Theme;
  largeText: boolean;
  highContrast: boolean;
  reduceMotion: boolean;
}

type Saved = Partial<Record<keyof Appearance, unknown>> | null;

/** Relit l'apparence ; tout ce qui manque ou n'est pas valide retombe sur la valeur par défaut. */
export function loadAppearance(storage: Storage): Appearance {
  let raw: Saved = null;
  try {
    raw = JSON.parse(storage.getItem(APPEARANCE_KEY) ?? "null") as Saved;
  } catch {
    // Contenu illisible ou stockage refusé : réglages par défaut.
  }
  return {
    theme: raw?.theme === "light" || raw?.theme === "dark" ? raw.theme : "auto",
    largeText: raw?.largeText === true,
    highContrast: raw?.highContrast === true,
    reduceMotion: raw?.reduceMotion === true,
  };
}

/** Enregistre l'apparence ; un stockage plein ou interdit n'empêche pas de continuer. */
export function saveAppearance(storage: Storage, value: Appearance): boolean {
  try {
    storage.setItem(APPEARANCE_KEY, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Reflète les réglages par des attributs sur <html>, que lit index.css. « Auto » : la préférence du système décide. */
export function applyAppearance(root: Element, value: Appearance): void {
  if (value.theme === "auto") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", value.theme);
  root.toggleAttribute("data-large-text", value.largeText);
  root.toggleAttribute("data-high-contrast", value.highContrast);
  root.toggleAttribute("data-reduce-motion", value.reduceMotion);
}
