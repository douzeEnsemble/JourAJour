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
/** L'unité accordée au nombre : « 1 verre », « 1,5 verre », « 2 verres » (l'unité se saisit au pluriel ; « pas », « fois », « jus » ne changent pas). */
export function unitFor(unit: string, value: number): string {
  return Math.abs(value) < 2 ? unit.replace(/([^aiu])s$/, "$1") : unit;
}

export function formatAmount(value: number, decimals: Decimals): string {
  return value.toLocaleString("fr-FR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

/** Ajoute `delta` à `value` sans descendre sous 0 ; arrondi au centième (0,1 + 0,2 ne doit pas donner 0,30000000000000004). */
export function shiftAmount(value: number, delta: number): number {
  return Math.max(0, Math.round((value + delta) * 100) / 100);
}
