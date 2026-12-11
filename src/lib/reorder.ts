/**
 * Place où poser une ligne glissée : les `centers` sont les milieux verticaux des lignes, de haut en bas,
 * `y` la position du doigt ; on prend la première ligne dont le milieu est à la hauteur du doigt ou en dessous,
 * ou la dernière si le doigt passe sous toutes.
 */
export function dropIndex(centers: readonly number[], y: number): number {
  const index = centers.findIndex((center) => y <= center);
  return index === -1 ? centers.length - 1 : index;
}
