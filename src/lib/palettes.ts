import { HUES } from "./hues";

export interface LegendEntry {
  /** Absent pour une couleur pas encore enregistrée. */
  id?: string;
  label: string;
  hue: string;
}

/** Des teintes assorties, dans l'ordre où elles colorent une légende. */
export interface Palette {
  id: string;
  name: string;
  hues: readonly string[];
}

export const PALETTES: readonly Palette[] = [
  { id: "vert-rouge", name: "Du vert au rouge", hues: ["vert", "vert-clair", "jaune", "orange", "rouge"] },
  { id: "feu", name: "Feu tricolore", hues: ["vert", "jaune", "rouge"] },
  { id: "bleus", name: "Bleus", hues: ["bleu-ciel", "bleu", "violet"] },
  { id: "chaud", name: "Chaud", hues: ["jaune", "ambre", "orange", "corail", "rouge", "framboise"] },
  { id: "froid", name: "Froid", hues: ["menthe", "turquoise", "bleu-ciel", "bleu", "indigo", "violet"] },
  { id: "pastel", name: "Pastel", hues: ["rose", "sable", "menthe", "bleu-ciel", "lavande"] },
  { id: "terre", name: "Terre", hues: ["sable", "olive", "marron", "ardoise"] },
  { id: "arc-en-ciel", name: "Arc-en-ciel", hues: ["rouge", "orange", "jaune", "vert", "bleu", "violet"] },
];

/** Couleurs d'un calendrier chiffré suivant une palette : `min` prend la première teinte, `max` la dernière. */
export interface ColorScale {
  palette: string;
  min: number;
  max: number;
}

/** Palette d'identifiant `id`, ou `undefined` (identifiant relu d'une donnée non fiable). */
export function paletteOf(id: unknown): Palette | undefined {
  return PALETTES.find((palette) => palette.id === id);
}

/**
 * Teinte d'un chiffre sur une échelle : l'écart de `min` à `max` est partagé en autant de tranches
 * égales que la palette a de teintes ; en dessous de `min` ou au-dessus de `max`, la teinte du bout.
 */
export function scaleHue({ palette, min, max }: ColorScale, value: number): string {
  const hues = paletteOf(palette)!.hues;
  const slice = Math.floor(((value - min) / (max - min)) * hues.length);
  return hues[Math.min(Math.max(slice, 0), hues.length - 1)];
}

/** Un nombre de la clé d'une échelle : au plus deux décimales, virgule française. */
const bound = (value: number) => value.toLocaleString("fr-FR", { maximumFractionDigits: 2 });

/**
 * La clé d'une échelle : une ligne par teinte, avec les valeurs qu'elle couvre (les mêmes tranches
 * égales que `scaleHue` ; la première reprend tout ce qui est en dessous, la dernière tout ce qui est au-dessus), l'unité à la suite des nombres.
 */
export function scaleBands({ palette, min, max }: ColorScale, unit = ""): { hue: string; label: string }[] {
  const { hues } = paletteOf(palette)!;
  const width = (max - min) / hues.length;
  const suffix = unit === "" ? "" : ` ${unit}`;
  return hues.map((hue, i) => {
    const from = bound(min + i * width);
    const to = bound(min + (i + 1) * width);
    if (i === hues.length - 1) return { hue, label: `${from}${suffix} et plus` };
    return { hue, label: i === 0 ? `moins de ${to}${suffix}` : `${from} à ${to}${suffix}` };
  });
}

/**
 * Les teintes d'une palette pour une légende de `count` couleurs : réparties
 * de la première à la dernière quand la palette en a assez (une légende de 3
 * sur « Du vert au rouge » donne vert, jaune, rouge), reprises en boucle sinon.
 */
export function paletteHues(palette: Palette, count: number): string[] {
  const size = palette.hues.length;
  return Array.from({ length: count }, (_, i) =>
    // Stryker disable next-line EqualityOperator: à égalité (count === size), répartir et boucler donnent les mêmes indices.
    count <= size ? palette.hues[Math.round((i * (size - 1)) / (count - 1))] : palette.hues[i % size],
  );
}

/** Recolore la légende avec la palette, sans toucher aux noms ni au nombre de couleurs. */
export function applyPalette(options: readonly LegendEntry[], palette: Palette): LegendEntry[] {
  const hues = paletteHues(palette, options.length);
  return options.map((option, i) => ({ ...option, hue: hues[i] }));
}

/** La légende a-t-elle exactement les teintes que la palette lui donnerait ? (Plusieurs palettes peuvent coïncider.) */
export function usesPalette(options: readonly LegendEntry[], palette: Palette): boolean {
  const hues = paletteHues(palette, options.length);
  return options.every((option, i) => option.hue === hues[i]);
}

/** Première teinte que la légende n'utilise pas encore (il y en a toujours : 22 teintes, 8 couleurs au plus). */
export function unusedHue(options: readonly LegendEntry[]): string {
  return HUES.find((hue) => !options.some((option) => option.hue === hue.id))!.id;
}
