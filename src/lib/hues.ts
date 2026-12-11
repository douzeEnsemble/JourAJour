// Teintes prédéfinies, rangées dans l'ordre du cercle chromatique puis les
// neutres, choisies pour rester lisibles : `ink` est la couleur du texte posé
// sur la teinte (contraste d'au moins 4,5:1, vérifié par les tests, A11Y-05).
// Un identifiant ne change jamais : il est enregistré dans les calendriers.
export interface Hue {
  id: string;
  label: string;
  color: string;
  ink: string;
}

const LIGHT_INK = "#ffffff";
const DARK_INK = "#171a2b";

export const HUES: readonly Hue[] = [
  { id: "rouge", label: "Rouge", color: "#c62828", ink: LIGHT_INK },
  { id: "framboise", label: "Framboise", color: "#ad1457", ink: LIGHT_INK },
  { id: "rose", label: "Rose", color: "#f06292", ink: DARK_INK },
  { id: "corail", label: "Corail", color: "#ff8a65", ink: DARK_INK },
  { id: "orange", label: "Orange", color: "#f08a3e", ink: DARK_INK },
  { id: "ambre", label: "Ambre", color: "#ffb300", ink: DARK_INK },
  { id: "jaune", label: "Jaune", color: "#f2c230", ink: DARK_INK },
  { id: "olive", label: "Olive", color: "#736a12", ink: LIGHT_INK },
  { id: "vert-clair", label: "Vert clair", color: "#9ccc65", ink: DARK_INK },
  { id: "vert", label: "Vert", color: "#2e7d32", ink: LIGHT_INK },
  { id: "menthe", label: "Menthe", color: "#4db6ac", ink: DARK_INK },
  { id: "turquoise", label: "Turquoise", color: "#00767f", ink: LIGHT_INK },
  { id: "bleu-ciel", label: "Bleu ciel", color: "#4fc3f7", ink: DARK_INK },
  { id: "bleu", label: "Bleu", color: "#1e63c6", ink: LIGHT_INK },
  { id: "indigo", label: "Indigo", color: "#3949ab", ink: LIGHT_INK },
  { id: "lavande", label: "Lavande", color: "#b39ddb", ink: DARK_INK },
  { id: "violet", label: "Violet", color: "#7b3fbf", ink: LIGHT_INK },
  { id: "prune", label: "Prune", color: "#7b1f5a", ink: LIGHT_INK },
  { id: "marron", label: "Marron", color: "#795548", ink: LIGHT_INK },
  { id: "sable", label: "Sable", color: "#d7c4a3", ink: DARK_INK },
  { id: "gris", label: "Gris", color: "#8a8fa3", ink: DARK_INK },
  { id: "ardoise", label: "Ardoise", color: "#37474f", ink: LIGHT_INK },
];

/** La teinte des chiffres sans palette : les calendriers n'ont pas de couleur à eux, la couleur vient de la palette ou de la légende. */
export const NEUTRAL_HUE = "ardoise";

/** Teinte d'un identifiant, ou la première si l'identifiant est inconnu (donnée importée). */
export function hueOf(id: string): Hue {
  return HUES.find((hue) => hue.id === id) ?? HUES[0];
}

export function isHueId(value: unknown): value is string {
  return HUES.some((hue) => hue.id === value);
}
