import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const DAY_SECONDS = 24 * 60 * 60

const runtimeCache = (cacheName: string, maxEntries: number, maxAgeDays: number) => ({
  cacheName,
  expiration: { maxEntries, maxAgeSeconds: maxAgeDays * DAY_SECONDS, purgeOnQuotaError: true },
  cacheableResponse: { statuses: [200] },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      manifest: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,jpg}'],
        clientsClaim: true,
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/covers\.openlibrary\.org\//,
            handler: 'CacheFirst',
            options: runtimeCache('covers', 300, 180),
          },
          {
            urlPattern: /^https:\/\/openlibrary\.org\/search\/authors\.json/,
            handler: 'StaleWhileRevalidate',
            options: runtimeCache('authors', 100, 180),
          },
          {
            urlPattern: /^https:\/\/(fonts\.googleapis\.com|api\.fontshare\.com)\//,
            handler: 'StaleWhileRevalidate',
            options: runtimeCache('font-styles', 10, 365),
          },
          {
            urlPattern: /^https:\/\/(fonts\.gstatic\.com|cdn\.fontshare\.com)\//,
            handler: 'CacheFirst',
            options: runtimeCache('font-files', 40, 365),
          },
        ],
      },
    }),
  ],
})
