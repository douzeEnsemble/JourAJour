# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Une seule personne, l'auteur (usage personnel, pas de comptes ni de partage). Elle ouvre l'appli surtout sur téléphone, souvent le soir ou en passant, pour noter sa journée en quelques secondes. Elle consulte ensuite le mois ou l'année pour voir comment les choses ont évolué.

## Product Purpose

Suivre des habitudes jour par jour. L'appli propose plusieurs calendriers, avec une valeur par jour et par calendrier. Le type de valeur est propre à chaque calendrier : chiffre (avec unité, pas, objectif « au moins » ou « à ne pas dépasser »), couleurs d'une légende, et à venir oui/non, échelle, texte, compteur. Elle réussit si la saisie d'un jour prend quelques secondes et si les vues Jour, Mois, Année et Ensemble donnent un aperçu lisible sans effort.

## Positioning

Des calendriers typés, sans compte et sans pression de séries. Chaque calendrier a son propre type de valeur. Les données restent sur l'appareil, l'appli fonctionne complètement hors ligne, et la synchronisation entre appareils est facultative.

## Operating Context

PWA installable, utilisée surtout sur téléphone, sans connexion nécessaire. Les données sont dans le `localStorage` (`jourajour.v1`). Une synchronisation facultative est prévue par un petit Worker Cloudflare, avec fusion case par case et code partagé. Elle reste inerte tant que `VITE_SYNC_WORKER_URL` n'est pas défini. Les jours passés se modifient librement, les jours futurs ne se saisissent pas.

## Capabilities and Constraints

- Interface et messages en français uniquement ; dates au format français, semaine du lundi au dimanche, jours en chaînes ISO locales.
- Local d'abord, sans compte ; toute donnée relue, importée ou venue du réseau est revalidée.
- Le type d'un calendrier est fixé à la création.
- Vues : Jour (aujourd'hui et jours passés), Calendriers (liste, vue mois et vue année par calendrier), Ensemble (tous les calendriers sur un mois), formulaire de création et de modification.
- Encore ouverts (voir `docs/2026-12-02-cadrage.md`) : types retenus en v1, plusieurs valeurs par jour, séries, fréquences non quotidiennes, rappels, export CSV, hébergement et domaine, nom affiché.

## Brand Commitments

Le nom est JourAJour. La voix est celle de l'interface actuelle, en français, sobre et directe.

JourAJour fait partie de la famille douzeEnsemble, dont la référence est le `DESIGN.md` du dépôt `Website`. Il en reprend le monogramme « dE » et les titres en Bricolage Grotesque (auto-hébergée), avec l'indigo pour accent. Il garde ses cartes en relief. Ces deux reprises sont une cible : elles ne sont pas encore dans l'application.

## Evidence on Hand

Aucun utilisateur ni retour externe : un seul utilisateur, l'auteur. Ne rien inventer en matière d'audience ou de chiffres. Les maquettes et pistes existantes sont dans `docs/maquettes/` (`grille-detail.html`, `refonte-ux-ui.html`) ; le cadrage est dans `docs/2026-12-02-cadrage.md`.

## Product Principles

1. Saisir un jour doit prendre quelques secondes, avec peu de gestes depuis l'ouverture.
2. Chaque type de valeur est traité pour ce qu'il est : un chiffre n'est pas une couleur, un objectif n'est pas une série.
3. Les données appartiennent à l'appareil : hors ligne d'abord, sans compte, synchronisation seulement si on la choisit.
4. Pas de pression : l'appli enregistre et montre, elle ne culpabilise pas.
5. Un même jour se lit pareil dans toutes les vues.

## Accessibility & Inclusion

Cible WCAG AA : contraste d'au moins 4,5:1, clavier complet, reflow à 320 px avec texte agrandi, axe-core vérifié dans les thèmes clair et sombre. Les préférences d'affichage sont prévues (A11Y-11).
