/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// The hosted copy lives in a sub-folder (GitHub Pages), so the base path comes from the build.
const base = process.env.VITE_BASE ?? '/';

export default defineConfig({
  base,
  // The sweeps over every area, length and level are slow on a busy machine.
  test: { testTimeout: 30_000 },
  plugins: [
    tailwindcss(),
    VitePWA({
      // A new version waits until the app is closed, so it never reloads mid-workout.
      registerType: 'prompt',
      includeAssets: ['apple-touch-icon.png'],
      // Photos are 4 MB, so they are kept the first time they are seen instead of at install.
      workbox: {
        globPatterns: ['**/*.{js,css,html}'],
        runtimeCaching: [{ urlPattern: /\/photos\/.*\.jpg$/, handler: 'CacheFirst', options: { cacheName: 'photos', expiration: { maxEntries: 150 } } }],
      },
      manifest: {
        id: base,
        start_url: base,
        scope: base,
        name: 'Rep Coach',
        short_name: 'Rep Coach',
        description: 'Timed dumbbell workouts that run themselves.',
        display: 'standalone',
        theme_color: '#020617',
        background_color: '#020617',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
});
