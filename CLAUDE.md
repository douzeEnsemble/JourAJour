# CLAUDE.md

JourAJour (dépôt `douzeEnsemble/JourAJour`) : PWA React de suivi d'habitudes jour par jour, plusieurs calendriers, une valeur par jour et par calendrier selon le type du calendrier (chiffre, couleurs, oui/non, échelle, texte, compteur). Usage personnel ; données locales d'abord, synchro facultative entre appareils prévue (modèle de Quine). Cadrage et décisions : `docs/2026-12-02-cadrage.md`.

Interface, commentaires et messages de commit en français.

## Design

Apparence décrite dans `DESIGN.md`, dans la famille douzeEnsemble (référence : `DESIGN.md` du dépôt `Website`). Thème et accessibilité : `src/lib/appearance.ts` et `src/components/AppearanceButton.tsx`. Les couleurs des données (teintes) ne servent jamais à l'interface.

## Commandes

```bash
npm run dev             # serveur de développement
npm run build           # tsc -b && vite build (dist/)
npm run preview         # sert le build
npm run lint            # oxlint --deny-warnings && depcruise src
npm run typecheck       # tsc -b
npm test                # vitest run
npm run test:coverage   # seuils 100 % (vitest.config.ts)
npm run test:e2e        # playwright (chromium + mobile-chrome), contre le build de production
npm run test:mutation   # stryker, seuil 100 %
```

Lancer un seul test : `npx vitest run src/App.test.tsx -t "<nom du test>"`, `npx playwright test e2e/home.spec.ts`. Un seul module en mutation : `MUTATE=src/lib/updatePrompt.ts npm run test:mutation` (clé de `targets` dans `stryker.config.mjs`).

Dépendances : lockfile écrit avec npm 11 (`npx --yes npm@11 install …`, vérifier par `npx --yes npm@11 ci`), Node 26 en CI (SCR-02).

## Architecture

- `src/main.tsx` : point d'entrée (exclu de la couverture et de la mutation), monte `App` et `PwaBanners`.
- `src/App.tsx` : seul propriétaire de l'état (`{ calendars, entries }`), chaque changement passe par `update` qui enregistre (`saveState`) et met à jour l'affichage ensemble. Routage par le hash (`useHashRoute`, repris de Quine) : `#nouveau` → `CalendarForm`, `#calendrier/<id>` → `MonthView`, `#calendrier/<id>/modifier` → `CalendarForm` en modification, `#calendriers` → `CalendriersView` (liste des calendriers : mois, modification, création), `#ensemble` → `OverviewView`, `#jour/<jour>` → `TodayView` ouvert sur ce jour passé (invalide ou futur : aujourd'hui), sinon `TodayView`. Toute nouvelle liste de calendriers passe par `setCalendars`, qui revalide les jours (`sanitizeEntries`) : un calendrier supprimé ou une couleur retirée emporte ses jours. Le jour courant est figé à l'ouverture (`useState`), jamais `new Date()` pendant le rendu (règle de pureté d'oxlint).
- `src/lib/` : logique pure (aucun import de l'interface, vérifié par dependency-cruiser).
  - `dates.ts` : jours en chaînes ISO locales (`YYYY-MM-DD`), jamais de `Date` stockée ; semaines du lundi au dimanche ; formats français.
  - `calendars.ts` : types `Calendar` (aucune couleur propre : la couleur vient de l'échelle `scale` ou de la légende `palette` ; une ancienne `hue` est ignorée à la relecture ; `number` : unité, pas des boutons (`step`), décimales, objectif « au moins » ou « à ne pas dépasser » (`atMost`, case du formulaire ; absent des anciennes données : « au moins »), échelle de couleurs facultative (`scale` : palette, minimum, maximum) ; `palette` : légende de 2 à 8 couleurs), `draftError`/`buildCalendar`/`draftOf`/`updateCalendar` pour le formulaire (une couleur de légende déjà enregistrée garde son identifiant, donc ses jours), `moveCalendar`, `sanitizeCalendar` pour toute donnée relue.
  - `entries.ts` : une valeur (et une note facultative) par calendrier et par jour, opérations immuables, `sanitizeEntries`.
  - `hues.ts` : 22 teintes prédéfinies (fond + encre, contraste ≥ 4,5:1 vérifié par les tests), pas de couleur libre ; un identifiant de teinte ne change jamais (il est enregistré). `palettes.ts` : jeux de teintes (`PALETTES`) qui recolorent une légende sans toucher à ses noms ni à leur nombre (`applyPalette` : teintes réparties de la première à la dernière, en boucle si la légende est plus longue ; `usesPalette` dit si une légende a les teintes d'une palette ; `unusedHue` ; `scaleHue` : teinte d'un chiffre sur une échelle, l'écart min–max partagé en tranches égales, une par teinte). `amount.ts` : saisie (virgule ou point) et affichage des nombres. `stats.ts` : bilans de la vue mois ou année, `meetsGoal` (objectif respecté selon son sens), intensité d'un chiffre (`numberLevel`, de 1 à 4, selon l'échelle `yearReference` : l'objectif, ou le plus grand chiffre de l'année civile, pour que toutes les vues colorent un même jour pareil ; un objectif « au plus » devient une limite : 1 jusqu'à elle, puis de 2 à 4 jusqu'au plus grand chiffre ; `numberLook` : avec une échelle de palette, la teinte de la tranche au palier 4, sinon `NEUTRAL_HUE` (l'ardoise, `hues.ts`) au palier de `numberLevel`). Rendu : classes `tone-1` à `tone-4` (chiffre écrit dessus : paliers clairs à encre normale, dernier palier en teinte pleine avec `--hue-ink`) et `level-1` à `level-4` (petites cases sans texte de la vue année), variables posées par `hueVars` (`src/components/hueVars.ts`). `entryText.ts` : ce qu'une case affiche et annonce. `storage.ts` : `localStorage` (`jourajour.v1`), lecture défensive qui revalide tout.
  - `updatePrompt.ts` (mise à jour PWA, dépendances injectées), `appVersion.ts` (constante `__APP_VERSION__`).
- `src/views/` : `TodayView` (bande de la semaine, une carte par calendrier : nom, objectif, « Comme la veille » (chiffre non nul ou couleur), saisie à droite ; ← →, glissement (zone pleine hauteur, indice « Glissez… » sur écran tactile jusqu'au premier glissement, préférence `swiped`) et sélecteur de date changent de jour ; « Annuler » après un geste sans inverse ; la création et le réordonnancement sont dans `CalendriersView`), `MonthView` (bascule Mois / Année : grille du mois ou `YearOverview`, douze petits mois dont chacun ouvre sa vue mois ; bilan de la période), `OverviewView` (titre « Ensemble » ; sa clé dit le sens d'une teinte sans échelle ; tous les calendriers sur un mois, une ligne par calendrier dans chaque case, un jour mène à `#jour/<jour>`), `CalendarForm` (création et modification : type fixe, avertissement avant d'effacer des jours, suppression). « Aujourd'hui » affiche un bouton « Aujourd'hui » dès qu'on regarde un autre jour (retour au jour actuel, adresse vidée, focus sur le titre) et un mode « Réordonner » (boutons ↑/↓ en `aria-disabled` aux extrémités pour garder le focus, annonce `aria-live`). Chaque vue appelle `useViewHeading` (titre du document, focus sur le `h1`).
- `src/components/` : `YearOverview` (douze petits mois d'un calendrier, couleurs ou intensités `level-1` à `level-4` de `--hue`), `ArmedButton` (confirmation au même endroit : un clic arme, un second dans les 3 s confirme), `HuePicker`/`HueGrid` (choix d'une teinte avec aperçu ; le panneau ne se referme qu'au pointeur ou à Échap, pour qu'on puisse parcourir les teintes au clavier), `CalendarRow` (une ligne du tableau « Jour » : pas à pas ou pastilles de couleur, bouton « … » vers la saisie détaillée), `TabBar` (onglets fixés en bas : Jour, Calendriers, Ensemble ; `aria-current` sur le courant ; absente des formulaires `#nouveau` et `…/modifier` ; un mois de calendrier marque « Calendriers »), `DayEditor` (saisie détaillée en dialogue, `useFocusTrap`, Échap), `PwaBanners`.
- Jours futurs non saisissables ; jours passés librement modifiables.
- À venir (voir le cadrage) : autres types, préférences d'affichage, export, `worker/` (projet npm séparé, synchro par fusion case par case).

## Architecture exécutable

`.dependency-cruiser.cjs` (lancé par `npm run lint`) : pas de cycle, pas d'orphelin, `src/lib/` pur. Détail et pièges dans `doc/architecture.md`.

## Philosophie de test

- Unitaire (Vitest + Testing Library, jsdom) : toute la logique et tous les composants, couverture 100 % sur `src/**` sauf `main.tsx`, `vite-env.d.ts`, `src/test/**`.
- Mutation (Stryker) 100 % : runner `command` (le runner vitest officiel n'exécute presque aucun test par mutant sous Vitest 5) et `tsconfigFile` volontairement absent (le préprocesseur tsconfig de Stryker plante sous TypeScript 7). `targets` associe chaque module à ses tests ; un nouveau module s'y ajoute. Un mutant équivalent se traite en simplifiant le code.
- Les tests d'interface comparent la structure exacte (`innerHTML`), pour qu'un texte ou une classe injectés par un mutant échouent.
- E2E (Playwright) contre le build de production : axe-core dans les deux thèmes (A11Y-02, A11Y-05), reflow à 320 px avec texte agrandi (A11Y-06), manifeste (PWA-01), hors ligne (PWA-05).

## Versionnement

Commits conventionnels (`type(portée): sujet`), hook : `git config core.hooksPath .githooks`. La version vient des commits (semantic-release, `release.yml`) : ne jamais l'écrire à la main. Version affichée (VER-09) : dernier tag `v*` lu par `.github/scripts/app-version.mjs` (identique dans tous les dépôts), constante `__APP_VERSION__` affichée au pied de l'accueil ; `pages.yml` fait un checkout en `fetch-depth: 0` et attend la release (`wait-release.sh`). Les tests figent la valeur (`9.9.9-test`).

## CI/CD

- `ci.yml` : Linter, Vérification des types, Tests unitaires + couverture, Tests fonctionnels (Playwright), Audit des dépendances, Mutation testing (plan → un job par module → synthèse « Mutation testing (logique pure) » ; PR : modules touchés, nuit : tous), Build de production. Plus `codeql.yml` (Analyse), `conventional_commits.yml`, `audit.yml`, `node-updates.yml` et `major-updates.yml` (secret `UPDATE_TOKEN`), `dependabot.yml`. Actions épinglées par SHA.
- `pages.yml` : GitHub Pages après une CI verte sur `main` (`workflow_run`), `VITE_SYNC_WORKER_URL` lue dans les variables du dépôt.
- Ruleset : `.github/rulesets/main.json` (10 checks requis), à appliquer avec `scripts/apply-rulesets.sh` du guide ; audit `high` complet via `.github/scripts/audit-check.mjs`, exceptions datées dans `.github/audit-exceptions.json` (CI-13).

## Modèle de confidentialité / sécurité

Données dans le `localStorage` de l'appareil, aucun compte. La future synchro reposera sur un code partagé (secret, pas une authentification) : toute donnée venue du réseau ou d'un import sera revalidée à chaque point d'usage (couleurs, textes), comme dans Quine. CSP stricte dans `index.html` (aucun script inline).

## PWA

`registerType: 'prompt'` : une nouvelle version est annoncée, jamais appliquée en silence (`src/lib/updatePrompt.ts` + `PwaBanners`). Bandeau hors ligne tant que `navigator.onLine` est faux ; `e2e/pwa-offline.spec.ts` le vérifie après un rechargement hors ligne.

## Pièges locaux

- Le dépôt GitHub est en **SHA-256** (format d'objets git) : un dépôt local créé avec `git init` par défaut (SHA-1) ne peut pas y pousser (« mismatched algorithms »). Toujours partir d'un `git clone`.
- `dependency-cruiser` affiche `missing-tsc-transpiler` avec TypeScript 7 : attendu, `@swc/core` fait l'analyse.
