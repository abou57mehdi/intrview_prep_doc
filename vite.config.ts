import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'leetqoodee — interview prep',
        short_name: 'leetqoodee',
        description: 'Offline reader for interview notes',
        theme_color: '#111111',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Precache app shell + all synced content/images for full offline use.
        globPatterns: ['**/*.{js,css,html,svg,png,md,json}'],
        // manifest.json is served network-first so content updates are seen immediately.
        globIgnores: ['**/content/manifest.json'],
        navigateFallbackDenylist: [/^\/content\//, /^\/img\//],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /\/content\/manifest\.json$/,
            handler: 'NetworkFirst',
            options: { cacheName: 'manifest', networkTimeoutSeconds: 4 },
          },
        ],
      },
    }),
  ],
})
