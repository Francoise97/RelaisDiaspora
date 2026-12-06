/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: false,
    // les parcours Playwright (dossier e2e) ont leur propre lanceur : npm run e2e
    exclude: ['e2e/**', 'node_modules/**', 'dist/**'],
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Relais Diaspora',
        short_name: 'Relais',
        description: 'Commandez et suivez des missions au pays',
        theme_color: '#0f5132',
        background_color: '#fffaf0',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        navigateFallback: '/index.html',
        runtimeCaching: [{
          // marche en local et une fois déployé : toute URL contenant /api/v1/
          urlPattern: ({ url }) => url.pathname.includes('/api/v1/'),
          handler: 'NetworkFirst',
          options: { cacheName: 'api-cache', networkTimeoutSeconds: 3 },
        }],
      },
    }),
  ],
})
