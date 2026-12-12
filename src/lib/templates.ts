import { DEFAULT_DRAFT, type CalendarDraft } from "./calendars";

export interface Template {
  id: string;
  label: string;
  /** Ce que le modèle suit, en quelques mots. */
  hint: string;
  draft: CalendarDraft;
}

/** Calendriers prêts à l'emploi proposés au premier lancement ; chacun est un brouillon valide, créé en un geste. */
export const TEMPLATES: readonly Template[] = [
  { id: "eau", label: "Eau", hint: "chiffre · L", draft: { ...DEFAULT_DRAFT, name: "Eau", unit: "L", decimals: 2, step: "0,25", goal: "2" } },
  { id: "sommeil", label: "Sommeil", hint: "chiffre · h", draft: { ...DEFAULT_DRAFT, name: "Sommeil", unit: "h", decimals: 1, step: "0,5", goal: "8" } },
  {
    id: "humeur",
    label: "Humeur",
    hint: "couleurs · 5 choix",
    draft: {
      ...DEFAULT_DRAFT,
      name: "Humeur",
      kind: "palette",
      options: [
        { label: "Top", hue: "vert" },
        { label: "Bien", hue: "vert-clair" },
        { label: "Ok", hue: "jaune" },
        { label: "Moyen", hue: "orange" },
        { label: "Bof", hue: "rouge" },
      ],
    },
  },
  {
    id: "sport",
    label: "Sport",
    hint: "oui / non · deux couleurs",
    draft: {
      ...DEFAULT_DRAFT,
      name: "Sport",
      kind: "palette",
      options: [
        { label: "Oui", hue: "vert" },
        { label: "Non", hue: "gris" },
      ],
    },
  },
];
