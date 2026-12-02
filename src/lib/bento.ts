import type { Calendar } from "./calendars";

/**
 * Mosaïque à deux colonnes de la vue « Aujourd'hui » : quelles cartes prennent toute la largeur.
 * Une légende de couleurs est toujours large. Les chiffres vont par deux ; le dernier d'une suite
 * impaire s'élargit, pour ne jamais laisser de trou tout en gardant l'ordre choisi par l'utilisateur.
 */
export function wideCards(kinds: readonly Calendar["kind"][]): boolean[] {
  let run = 0;
  return kinds.map((kind, i) => {
    if (kind === "palette") {
      run = 0;
      return true;
    }
    run += 1;
    return run % 2 === 1 && kinds[i + 1] !== "number";
  });
}
