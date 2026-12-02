// Teintes prédéfinies, choisies pour rester lisibles : `ink` est la couleur du
// texte posé sur la teinte (contraste d'au moins 4,5:1, A11Y-05).
export interface Hue {
  id: string;
  label: string;
  color: string;
  ink: string;
}

export const HUES: readonly Hue[] = [
  { id: "vert", label: "Vert", color: "#2e7d32", ink: "#ffffff" },
  { id: "vert-clair", label: "Vert clair", color: "#9ccc65", ink: "#171a2b" },
  { id: "jaune", label: "Jaune", color: "#f2c230", ink: "#171a2b" },
  { id: "orange", label: "Orange", color: "#f08a3e", ink: "#171a2b" },
  { id: "rouge", label: "Rouge", color: "#c62828", ink: "#ffffff" },
  { id: "bleu", label: "Bleu", color: "#1e63c6", ink: "#ffffff" },
  { id: "violet", label: "Violet", color: "#7b3fbf", ink: "#ffffff" },
  { id: "gris", label: "Gris", color: "#8a8fa3", ink: "#171a2b" },
];

/** Teinte d'un identifiant, ou la première si l'identifiant est inconnu (donnée importée). */
export function hueOf(id: string): Hue {
  return HUES.find((hue) => hue.id === id) ?? HUES[0];
}

export function isHueId(value: unknown): value is string {
  return HUES.some((hue) => hue.id === value);
}
