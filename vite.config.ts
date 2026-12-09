import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // Relative base ensures seamless deployment on GitHub Pages, Electron, and Android Capacitor
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'LocalForge — Local Utility Suite',
        short_name: 'LocalForge',
        description: 'Privacy-first, 100% offline local utility suite for Web, Windows, and Android.',
        theme_color: '#090B10',
        background_color: '#090B10',
        display: 'standalone',
        icons: [
          {
            src: 'favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
      },
    }),
  ],
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          pdf: ['pdf-lib', 'pdfjs-dist'],
          data: ['papaparse', 'js-yaml', 'sql-formatter', 'diff'],
          markdown: ['marked', 'dompurify'],
          archive: ['jszip'],
          qr: ['qrcode', 'jsqr'],
        },
      },
    },
  },
});
