# Architecture

La description des couches (rôle de chaque dossier, ce qui est pur et ce qui est coque) est dans `CLAUDE.md`, section *Architecture*. Ce fichier garde ce qui s'**exécute** : les règles vérifiées à chaque `npm run lint`.

## Règles vérifiées (`.dependency-cruiser.cjs`)

Dossier analysé : `src/` (le Worker de synchronisation `worker/` arrivera avec la synchro, ses règles avec lui).

| Règle | Raison |
|---|---|
| `no-circular` | Un cycle empêche de raisonner sur un module isolé et fausse la mutation ciblée (MUT-04). |
| `no-orphans` | Un fichier que rien n'importe est du code mort : le supprimer (COV-05). |
| `lib-is-pure` | `src/lib/` est la logique pure : elle n'importe pas l'interface (composants, hooks, vues). |

Une exception se documente à côté de la règle (`pathNot` + raison), jamais par un assouplissement global.

## Pièges

- `dependency-cruiser` ne sait pas lire TypeScript 7 : sans `@swc/core` en devDependency, il analyse **0 module** et ne signale rien. L'avertissement `missing-tsc-transpiler` est attendu ; vérifier seulement que la sortie annonce un nombre de modules non nul.
