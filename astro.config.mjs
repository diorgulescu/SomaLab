import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import tailwind from '@astrojs/tailwind';
import AstroPWA from '@vite-pwa/astro';

const siteUrl = process.env.SITE_URL || 'https://somalab.github.io';
const rawBase = process.env.BASE_PATH || '/';
const basePath = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

export default defineConfig({
  site: siteUrl,
  base: basePath,
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    react(),
    tailwind({
      applyBaseStyles: false,
    }),
    mdx(),
    AstroPWA({
      mode: 'production',
      base: basePath,
      scope: basePath,
      registerType: 'autoUpdate',
      manifest: {
        name: 'SomaLab — Atlas 3D & Acreditare Fitness ANC',
        short_name: 'SomaLab',
        description:
          'SomaLab — Anatomie funcțională, biomecanică și fiziologia efortului. Atlas 3D și simulator de examen ANC (COR 342302 / 342303) — 100% Offline PWA.',
        theme_color: '#0b1120',
        background_color: '#0b1120',
        display: 'standalone',
        orientation: 'any',
        lang: 'ro',
        start_url: basePath,
        scope: basePath,
        icons: [
          {
            src: 'pwa-192x192.svg',
            sizes: '192x192',
            type: 'image/svg+xml',
            purpose: 'any',
          },
          {
            src: 'pwa-512x512.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 18 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,svg,png,ico,json,glb,wasm,woff2}'],
        ignoreURLParametersMatching: [/.*/],
        navigateFallback: null,
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  vite: {
    resolve: {
      dedupe: ['react', 'react-dom'],
    },
    build: {
      chunkSizeWarningLimit: 1800,
    },
    ssr: {
      noExternal: ['three'],
    },
  },
});
