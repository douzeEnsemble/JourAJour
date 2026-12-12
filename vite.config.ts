import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { appVersion } from './.github/scripts/app-version.mjs'

// https://vite.dev/config/
export default defineConfig({
  // Chemins relatifs : le même build sert l'adresse github.io et le domaine (CD-05, CD-08).
  base: './',
  // Dernier tag v* (VER-09) ; le checkout de CI doit avoir l'historique (fetch-depth: 0).
  define: { __APP_VERSION__: JSON.stringify(appVersion()) },
  plugins: [
    react(),
    VitePWA({
      // Mise à jour annoncée, jamais appliquée en silence (PWA-04).
      registerType: 'prompt',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'JourAJour',
        short_name: 'JourAJour',
        description: "Suivez vos habitudes jour par jour, dans plusieurs calendriers.",
        theme_color: '#3f4bd8',
        background_color: '#ffffff',
        display: 'standalone',
        lang: 'fr',
        start_url: './',
        scope: './',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
      },
    }),
  ],
})
