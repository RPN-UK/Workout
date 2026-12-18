import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    tailwindcss(),
    VitePWA({
      // A new version waits until the app is closed, so it never reloads mid-workout.
      registerType: 'prompt',
      includeAssets: ['apple-touch-icon.png'],
      // Photos are cached too, so demonstrations work offline.
      workbox: { globPatterns: ['**/*.{js,css,html,jpg}'] },
      manifest: {
        name: 'Rep Coach',
        short_name: 'Rep Coach',
        description: 'Timed dumbbell workouts that run themselves.',
        display: 'standalone',
        orientation: 'portrait',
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
