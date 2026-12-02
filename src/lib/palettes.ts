import { HUES } from "./hues";

export interface LegendEntry {
  label: string;
  hue: string;
}

/** Une légende prête à l'emploi : des teintes déjà assorties, avec des noms à adapter. */
export interface Palette {
  id: string;
  name: string;
  options: readonly LegendEntry[];
}

export const PALETTES: readonly Palette[] = [
  {
    id: "humeur",
    name: "Humeur",
    options: [
      { label: "Super", hue: "vert" },
      { label: "Bien", hue: "vert-clair" },
      { label: "Bof", hue: "orange" },
      { label: "Mauvais", hue: "rouge" },
    ],
  },
  {
    id: "feu",
    name: "Feu tricolore",
    options: [
      { label: "Bien", hue: "vert" },
      { label: "Moyen", hue: "jaune" },
      { label: "Mal", hue: "rouge" },
    ],
  },
  {
    id: "echelle",
    name: "Échelle de 5",
    options: [
      { label: "Très bien", hue: "vert" },
      { label: "Bien", hue: "vert-clair" },
      { label: "Moyen", hue: "jaune" },
      { label: "Mauvais", hue: "orange" },
      { label: "Très mauvais", hue: "rouge" },
    ],
  },
  {
    id: "oui-non",
    name: "Oui / non",
    options: [
      { label: "Oui", hue: "vert" },
      { label: "Non", hue: "rouge" },
    ],
  },
  {
    id: "intensite",
    name: "Intensité",
    options: [
      { label: "Faible", hue: "bleu-ciel" },
      { label: "Moyenne", hue: "bleu" },
      { label: "Forte", hue: "indigo" },
    ],
  },
  {
    id: "pastel",
    name: "Pastel",
    options: [
      { label: "Rose", hue: "rose" },
      { label: "Sable", hue: "sable" },
      { label: "Menthe", hue: "menthe" },
      { label: "Ciel", hue: "bleu-ciel" },
      { label: "Lavande", hue: "lavande" },
    ],
  },
  {
    id: "arc-en-ciel",
    name: "Arc-en-ciel",
    options: [
      { label: "Rouge", hue: "rouge" },
      { label: "Orange", hue: "orange" },
      { label: "Jaune", hue: "jaune" },
      { label: "Vert", hue: "vert" },
      { label: "Bleu", hue: "bleu" },
      { label: "Violet", hue: "violet" },
    ],
  },
];

/**
 * La palette dont la légende a exactement ces teintes, dans cet ordre (les noms
 * peuvent avoir été changés), ou `undefined`.
 */
export function paletteOf(options: readonly LegendEntry[]): Palette | undefined {
  return PALETTES.find(
    (palette) => palette.options.length === options.length && palette.options.every((option, i) => option.hue === options[i].hue),
  );
}

/** Première teinte que la légende n'utilise pas encore (il y en a toujours : 22 teintes, 8 couleurs au plus). */
export function unusedHue(options: readonly LegendEntry[]): string {
  return HUES.find((hue) => !options.some((option) => option.hue === hue.id))!.id;
}
