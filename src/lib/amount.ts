export type Decimals = 0 | 1 | 2;

/**
 * Lit un nombre saisi (virgule ou point), positif ou nul, arrondi au nombre
 * de décimales du calendrier. `null` si la saisie n'est pas un tel nombre.
 */
export function parseAmount(text: string, decimals: Decimals): number | null {
  const normalized = text.trim().replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(normalized)) return null;
  const factor = 10 ** decimals;
  return Math.round(Number(normalized) * factor) / factor;
}

/** « 11 240 », « 7,5 » : écriture française, décimales du calendrier. */
export function formatAmount(value: number, decimals: Decimals): string {
  return value.toLocaleString("fr-FR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}
