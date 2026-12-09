import type { CSSProperties } from "react";
import { hueOf } from "../lib/hues";

/**
 * Variables CSS d'une teinte, pour les classes `tone-1` à `tone-4` et `level-1` à `level-4` :
 * `--hue` (la couleur) et `--hue-ink` (l'encre lisible dessus, contraste vérifié par hues.ts).
 */
export function hueVars(id: string): CSSProperties {
  const hue = hueOf(id);
  return { "--hue": hue.color, "--hue-ink": hue.ink } as CSSProperties;
}
