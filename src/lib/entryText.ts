import { formatAmount, unitFor } from "./amount";
import type { Calendar } from "./calendars";
import type { Entry } from "./entries";
import { hueOf, type Hue } from "./hues";

export interface EntryText {
  /** Texte court affiché dans une case (le chiffre ; vide pour une couleur). */
  short: string;
  /** Ce que la case annonce aux lecteurs d'écran. */
  spoken: string;
  /** Teinte de la couleur choisie, pour un calendrier en couleurs. */
  hue: Hue | undefined;
}

/** Ce qu'une case de calendrier affiche et annonce pour un jour saisi. */
export function entryText(calendar: Calendar, entry: Entry): EntryText {
  if (calendar.kind === "number") {
    const amount = formatAmount(entry.value as number, calendar.decimals);
    return { short: amount, spoken: calendar.unit === "" ? amount : `${amount} ${unitFor(calendar.unit, entry.value as number)}`, hue: undefined };
  }
  const option = calendar.options.find((o) => o.id === entry.value)!;
  return { short: "", spoken: option.label, hue: hueOf(option.hue) };
}
