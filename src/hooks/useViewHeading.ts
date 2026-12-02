import { useEffect, useRef } from "react";

/**
 * Titre d'une vue (A11Y-09) : met à jour le titre de l'onglet et place le
 * focus sur le `<h1>` au montage, pour qu'un changement de vue s'annonce.
 */
export function useViewHeading(title: string) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    document.title = `${title} · JourAJour`;
  }, [title]);

  useEffect(
    () => {
      // Toujours défini : le ref est posé sur un <h1> rendu sans condition.
      ref.current!.focus();
    },
    // Stryker disable next-line ArrayDeclaration: `[]` et un tableau constant non vide sont équivalents (effet monté une seule fois)
    [],
  );

  return ref;
}
