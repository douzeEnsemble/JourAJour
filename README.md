# JourAJour

PWA de suivi d'habitudes jour par jour : plusieurs calendriers, une case par jour, et pour chaque calendrier son type de valeur (chiffre, couleurs, oui/non…). Les données restent sur l'appareil et l'application fonctionne hors ligne ; une synchronisation facultative entre appareils viendra par un petit Worker Cloudflare.

## Stack

React + TypeScript + Vite, PWA via [`vite-plugin-pwa`](https://vite-pwa-org.netlify.app/). Qualité selon le guide `douzeEnsemble/dev-good-practices` : couverture et mutation à 100 %, tests e2e Playwright avec axe-core.

## Scripts

```bash
npm ci            # installe les dépendances
npm run dev       # serveur de développement
npm run build     # build de production (dist/)
npm run preview   # sert le build de production localement
npm run lint      # oxlint + dependency-cruiser
npm run typecheck
npm run test:coverage
npm run test:e2e
npm run test:mutation
```
