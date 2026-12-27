import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Content Security Policy for the built app. Everything (code, fonts, art, puzzles) is served from
// our own origin, so nothing else is allowed. Added only to production builds because the dev
// server injects inline scripts. frame-ancestors can't be set in a meta tag: see docs/SECURITY.md.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ')

function contentSecurityPolicy(): Plugin {
  return {
    name: 'krossworld-csp',
    apply: 'build',
    transformIndexHtml: (html) =>
      html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`),
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    contentSecurityPolicy(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'THIRD-PARTY-NOTICES.txt'],
      workbox: {
        // Cache fonts, artwork and notices as well as code, so every screen works offline
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,txt}'],
      },
      manifest: {
        name: 'Krossworld!',
        short_name: 'Krossworld!',
        description: 'A cozy arrow-word crossword adventure for two players on one device.',
        theme_color: '#A8C8A0',
        background_color: '#A8C8A0',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        categories: ['games', 'education'],
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
