---
name: JourAJour
description: Suivi d'habitudes jour par jour, calendriers typés, sans compte.
colors:
  ink: "#05131d"
  ink-night: "#e8eaed"
  paper: "#ffffff"
  paper-night: "#0f1419"
  muted: "#3d4650"
  muted-night: "#b4bac2"
  indigo: "#3f4bd8"
  indigo-night: "#8f99ff"
  line: "#d5d8dc"
  line-night: "#3a424c"
  surface: "#ffffff"
  surface-night: "#182029"
  danger: "#b3261e"
  danger-night: "#ff8a80"
typography:
  title:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  value:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.15rem"
    fontWeight: 750
    lineHeight: 1.1
  label:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 400
    lineHeight: 1.3
  micro:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.65rem"
    fontWeight: 700
    lineHeight: 1.2
  caption:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.3
  small:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 400
    lineHeight: 1.3
  row-title:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 700
    lineHeight: 1.3
  section:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.1rem"
    fontWeight: 700
    lineHeight: 1.2
  stat:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 700
    lineHeight: 1.2
  stepper:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.3rem"
    fontWeight: 400
    lineHeight: 1.2
  glyph:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.4rem"
    fontWeight: 400
    lineHeight: 1.2
  amount-sheet:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.6rem"
    fontWeight: 700
    lineHeight: 1.2
  tab-arrow:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 400
    lineHeight: 1.2
rounded:
  hairline: "2px"
  xs: "0.3rem"
  sm: "0.5rem"
  md: "0.6rem"
  lg: "0.75rem"
  sheet: "1.2rem"
  pill: "999px"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "1rem"
  lg: "1.5rem"
components:
  button:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 1rem"
    height: "2.75rem"
  button-primary:
    backgroundColor: "{colors.indigo}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "0 1rem"
    height: "2.75rem"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0.4rem 0.6rem"
    height: "2.75rem"
  month-cell:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0.2rem 0.3rem"
    height: "2.9rem"
  stats-band:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "0.5rem 0.75rem"
  sheet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sheet}"
    padding: "1rem"
---

# Design System: JourAJour

## Overview

**Creative North Star: "Le calendrier mural"**

JourAJour se lit comme un calendrier accroché au mur : des grilles de cases qui se remplissent au fil des jours. Le cadre est volontairement neutre, blanc ou nuit, avec une encre bleu-nuit et des filets fins. La seule vraie couleur à l'écran est celle des données : les 22 teintes prédéfinies que l'on attribue aux valeurs. L'interface s'efface pour laisser les cases parler.

L'accent est un indigo d'encre, unique et froid. Il sert aux actions, à l'onglet courant et au focus, jamais à colorer une donnée. Le ton est sobre et direct, sans félicitations ni séries à ne pas casser. Les clairs et les sombres sont deux réglages d'un même jeu de jetons (`light-dark()`), pas deux thèmes dessinés séparément.

**Famille douzeEnsemble.** JourAJour est un intercalaire du classeur douzeEnsemble (`DESIGN.md` du dépôt `Website`). Il en reprend le monogramme « dE » (barre du haut), les titres en Bricolage Grotesque, les neutres communs, le bouton pilule et les réglages de thème et d'accessibilité. Son accent reste l'indigo. Ses cartes en relief, ses cases à plat et ses teintes de données sont des exceptions assumées.

**Key Characteristics:**
- Cadre neutre, couleur réservée aux données (teintes prédéfinies, jamais de couleur libre).
- Un seul accent indigo, fonctionnel.
- Cibles tactiles d'au moins 2,75 rem (44 px).
- Filets de 1 px et surfaces teintées pour séparer ; relief doux sur les cartes qui regroupent, cases de données à plat.
- Chiffres tabulaires pour que les valeurs s'alignent d'un jour à l'autre.

## Colors

Un cadre bleu-nuit et blanc, traversé par les couleurs des données.

### Primary
- **Indigo d'encre** (#3f4bd8 ; #8f99ff en sombre) : boutons principaux, onglet courant, focus (3 px), choix coché. Texte posé dessus : blanc en clair, #0f1419 en sombre.

### Neutral
- **Encre bleu-nuit** (#05131d ; #e8eaed en sombre) : texte, jour sélectionné de la bande de semaine, repère « aujourd'hui ».
- **Papier** (#ffffff ; #0f1419) : fond de page, de boutons et de champs.
- **Gris d'encre** (#3d4650 ; #b4bac2) : texte secondaire, objectifs, unités, notes.
- **Filet** (#d5d8dc ; #3a424c) : séparateurs et bordures de 1 px.
- **Surface** (#ffffff ; #182029) : cartes (lignes des calendriers, bilan, panneaux, mini-mois), cases du mois, bascule Mois / Année. En sombre elle est plus claire que le fond : c'est elle qui élève les cartes.
- **Danger** (#b3261e ; #ff8a80) : suppression et erreurs, toujours avec un texte.

### Teintes de données
Vingt-deux teintes prédéfinies (Rouge, Framboise, Rose, Corail, Orange, Ambre, Jaune, Olive, Vert clair, Vert, Menthe, Turquoise, Bleu ciel, Bleu, Indigo, Lavande, Violet, Prune, Marron, Sable, Gris, Ardoise), chacune avec son encre (blanc ou #171a2b, contraste ≥ 4,5:1 vérifié par les tests). Un identifiant de teinte ne change jamais. Un chiffre sans échelle prend l'ardoise ; l'intensité va de `tone-1` (15 % de teinte sur le fond) à `tone-4` (teinte pleine, texte en encre de la teinte).

### Named Rules
**The Data-Only Color Rule.** La couleur appartient aux données. L'interface n'emploie que l'indigo d'accent et les neutres ; aucune teinte de donnée ne sert de décor.
**The Same Day, Same Look Rule.** Un jour se colore pareil dans toutes les vues (jour, mois, année, ensemble), selon la même référence d'intensité.

## Typography

**Titres :** Bricolage Grotesque, auto-hébergée (`src/fonts/`, licence OFL), pour `h1`, `h2` et `h3`. **Texte et chiffres :** pile système (`system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`), pour l'allure de l'appareil. La police des titres est précachée : l'appli reste hors ligne.

### Hierarchy
- **Titre** (700, 1.35rem, 1.2) : un `h1` par vue, qui reçoit le focus à l'arrivée.
- **Section** (700, 1.1rem) : titres de mois et de panneau. **Bilan** (700, 1.2rem) : chiffres clés.
- **Nom de ligne** (700, 1.05rem, 1.3) : nom d'un calendrier dans la vue Jour.
- **Corps** (400, 1rem, 1.5) : texte courant.
- **Valeur** (750, 1.15rem, 1.1, chiffres tabulaires) : le chiffre saisi d'un calendrier. Dans la saisie détaillée : 700, 1.6rem.
- **Petit** (0.9rem, gris d'encre) : onglets, indications, bilan. **Étiquette** (0.8rem) : objectifs, unités, notes. **Légende** (0.75rem) : jours de la semaine, valeurs des petites cases. **Micro** (0.65rem) : texte des repères d'Ensemble.
- **Glyphes** (1,3 à 1,5 rem) : −, +, ‹, › et « … » dans leurs boutons.

## Layout

Une colonne centrée de 40 rem maximum, choix assumé (pensée pour le téléphone) : sur grand écran la page reste une colonne, sans second volet, et la barre d'onglets s'aligne dessus, marges de 1 rem (au moins 1,5 rem en haut), qui respectent les zones sûres. Pensée d'abord pour le téléphone : reflow à 320 px avec texte agrandi. Les lignes de la vue Jour passent la saisie sous le nom quand la place manque. Grilles de 7 colonnes pour les mois (écart de 0,25 rem), grille automatique de mini-mois de 8,5 rem minimum pour l'année. Rythme d'espacement : 0,25, 0,5, 0,75, 1, 1,5 rem. La barre d'onglets est fixée en bas (3,5 rem) ; le corps réserve sa hauteur.

## Elevation & Depth

Des cartes en relief, franc. Les blocs qui regroupent (lignes des calendriers sur Jour et Calendriers, bilan, panneau du jour, mini-mois, cartes de choix de type, lignes à réordonner) se posent sur la page par un fond de surface, un filet et une ombre décalée vers le bas. Les cases de données (jours du mois, cases de l'ensemble, petites cases de l'année) restent à plat : la couleur seule parle. En thème sombre l'ombre est plus dense, la surface est plus claire que le fond et un filet clair de 6 % souligne le bord haut.

**Shadow Vocabulary**
- **Niveau 1** (`--shadow-1` : `0 1px 3px` et `0 4px 12px`, encre à 12-16 % ; noir à 45-60 % en sombre, plus le filet clair haut) : cartes au repos.
- **Niveau 2** (`--shadow-2` : `0 2px 4px` et `0 10px 24px`, encre à 16-20 %) : mini-mois survolé, ligne déplacée, bandeau PWA et proposition « Annuler ».
- **Feuille** (`--shadow-sheet` : `0 -4px 24px`, vers le haut) : feuille de saisie, posée sur un voile `rgb(10 12 25 / 0.45)`.
- **Onglets** (`--shadow-tabbar` : `0 -2px 12px`, vers le haut) : barre d'onglets fixe.

### Named Rules
**The Flat Data Rule.** Une case qui porte une donnée n'a pas d'ombre : le relief sert à regrouper, jamais à décorer la couleur.

## Shapes

Des coins doucement arrondis (0,5 à 0,75 rem ; 0,75 rem pour les cartes, 1,2 rem en haut pour la feuille de saisie). Pastilles de couleur rondes, puces et chips en pilule, petites marques à 0,3 rem. Les cases de l'année sont presque carrées (2 px). Bordure de 1 px par défaut ; 2 px pour une case remplie ou sélectionnée.

## Components

### Buttons
De 2,75 rem de haut au moins, en pilule, bordure de 2 px. **Standard :** sans fond, bordure filet, graisse 600. **Principal :** la seule action principale de l'écran, fond indigo. **Rond :** 2,75 rem, réglages dans la barre du haut. **Lien :** souligné, sans bordure. **Danger :** texte et bordure rouges ; « armé » après un premier clic, fond plein (second clic dans les 3 s). Les cases de données et les mini-mois restent des cases (bordure de 1 px, coins doux). Désactivé : opacité 0,45. Focus : anneau indigo de 3 px, décalé de 2 px.

### Barre du haut
Monogramme « dE » à gauche (lien vers douzeensemble.fr), bouton rond à droite : dialogue « Apparence et accessibilité » (thème Auto, Clair ou Sombre, texte plus grand, contraste élevé, animations réduites). Elle défile avec la page : rien de fixe ne recouvre la saisie.

### Calendar Row (vue Jour)
Une carte par calendrier (surface, filet, ombre de niveau 1). Nom souligné en pointillé et suivi d'un chevron « › » (il mène au mois), puis le mot « Note » en pastille à filet, discret (note et saisie détaillée) ; objectif sous le nom, puis « Comme la veille (6 verres) » tant que le jour est vide, dans la colonne du nom pour que la saisie ne change pas de place ; la place du bouton reste réservée une fois le jour saisi, la carte ne rétrécit pas sous le pouce. − à 0 efface le jour (« Annuler » le rétablit). Saisie à droite : − valeur + pour un chiffre, qui s'accorde à l'unité (« 1 verre », « 2 verres ») ; pastilles de couleur (1,6 rem) pour une légende, chacune avec son nom en dessous, la choisie cerclée, son nom en gras suivi d'un × : la toucher à nouveau la retire. La liste de l'onglet Calendriers reprend la même carte.

### Month Cell
Case de 2,9 rem, fond surface, jour en haut à gauche et valeur en bas à droite. Remplie : bordure indigo de 2 px. Aujourd'hui : contour encre de 2 px. Objectif atteint : repère ✓ en haut à droite, à l'encre de la case.

### Year Mini-Month
Petite carte (fond surface, 0,75 rem), toutes de la même hauteur (six rangées), avec son titre et sa grille de jours de 2 px d'écart. Une clé sous la grille nomme les repères : point (objectif atteint), cadre (aujourd'hui), pointillé (à venir). Intensité `level-1` à `level-4` ; un point au centre marque un objectif atteint ; un jour futur est en pointillé.

### Stats Band
Bande de chiffres clés dans un cadre arrondi (0,75 rem) sur fond de surface, cellules qui grandissent pour remplir leur ligne et séparées par des filets de 1 px (aucun trou ni trait orphelin quand la bande passe à la ligne). Valeur 1,2 rem en gras, libellé gris. Sous un chiffre à échelle de couleurs, une clé : une ligne par teinte avec les valeurs qu'elle couvre.

### Navigation
Barre d'onglets fixe en bas (Jour, Calendriers, Ensemble), alignée sur la colonne sur grand écran : onglet courant en indigo, gras, avec un filet de 3 px au-dessus. Bascule Mois / Année en segments dans un cadre surface. Semaine : sept jours en bande sur toute la largeur, le jour choisi en encre pleine ; les flèches de semaine sont dans l'en-tête, à côté du titre. Aujourd'hui porte un point sous son numéro dans la bande. Sur un jour passé, « Revenir à aujourd'hui » est un lien sur la ligne de la date, qui garde sa hauteur : rien ne bouge. Glisser à gauche ou à droite (90 px au moins, presque à l'horizontale) change de jour, les cartes arrivent en fondu (hors mouvement réduit). Les gestes et raccourcis sont listés dans un bloc replié de l'onglet Calendriers.

### Inputs
2,75 rem de haut, bordure grise (`--muted`), coins de 0,5 rem. Choix de type de valeur en cartes (la cochée : bordure indigo de 2 px et fond indigo à 8 %).

### Day Sheet
Feuille en bas d'écran (jusqu'à 32 rem), coins hauts de 1,2 rem, qui se ferme au toucher du voile tant que rien n'est modifié ; − et + de 4 rem autour du champ (1,6rem, centré), puces de valeurs récentes en pilule. Entrée en 0,2 s, seulement si le mouvement est permis.

### Empty State
Un seul composant pour Jour, Calendriers et Ensemble : « Aucun calendrier pour l'instant », les modèles en un geste, puis « Créer un calendrier ». L'onglet Calendriers y ajoute « Nouveau calendrier » et « Réordonner » seulement quand il y a des calendriers.

### Advanced Settings
Bloc replié (`details`, cadre de 0,75 rem, résumé de 44 px) du formulaire d'un chiffre : précision, pas, couleurs. Il s'ouvre seul si une valeur n'est pas celle par défaut ou si une erreur s'y cache. Les boutons Enregistrer / Annuler du formulaire restent collés en bas de l'écran (`sticky`).

### Undo Toast
Bandeau d'encre posé au-dessus des onglets après un geste sans inverse sous la main : effacement, couleur remplacée, saisie détaillée, « Comme la veille » (« Humeur : effacé », bouton « Annuler »). 10 secondes ; sur un autre jour, il nomme le jour concerné. − et + ne le demandent pas : ils s'annulent l'un l'autre.

## Do's and Don'ts

### Do:
- **Do** réserver la couleur aux données : teintes prédéfinies seulement, jamais de couleur libre.
- **Do** garder l'indigo pour les actions, l'onglet courant et le focus.
- **Do** viser 2,75 rem au moins pour toute cible tactile.
- **Do** colorer un même jour pareil dans toutes les vues, avec `tone-N` pour un chiffre écrit et `level-N` pour une petite case sans texte.
- **Do** vérifier un contraste d'au moins 4,5:1 dans les deux thèmes avant d'ajouter une couleur.
- **Do** utiliser des chiffres tabulaires pour toute valeur numérique.
- **Do** respecter `prefers-reduced-motion` pour tout mouvement.
- **Do** donner du relief aux cartes avec `--shadow-1` ou `--shadow-2` et la couleur de surface, jamais une ombre sans décalage.

- **Do** garder Bricolage Grotesque auto-hébergée, réservée aux titres.

### Don't:
- **Don't** employer une teinte de donnée comme décor ou comme accent d'interface.
- **Don't** signifier un état par la seule couleur : prévoir texte, ✓ ou contour.
- **Don't** ajouter de série, de flamme ni de message de culpabilisation.
- **Don't** mettre d'ombre sur une case de donnée, ni d'ombre sans décalage ou à bord dur.
- **Don't** charger une police ou une ressource externe : l'appli reste hors ligne d'abord (CSP stricte).
- **Don't** écrire de valeurs de couleur en dur hors des jetons : passer par `var(--…)` et `light-dark()`.
