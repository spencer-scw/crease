import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

function loadDevCerts() {
  const certDir = 'certs'
  if (!fs.existsSync(certDir)) return undefined
  const files = fs.readdirSync(certDir)
  const keyFile = files.find((f) => f.endsWith('-key.pem'))
  const certFile = files.find((f) => f.endsWith('.pem') && !f.endsWith('-key.pem'))
  if (!keyFile || !certFile) return undefined
  return {
    key: fs.readFileSync(path.join(certDir, keyFile)),
    cert: fs.readFileSync(path.join(certDir, certFile)),
  }
}

const isGhPages = process.env.GITHUB_PAGES === 'true'

export default defineConfig({
  base: isGhPages ? '/crease/' : '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Crease',
        short_name: 'Crease',
        description: 'Origami folding instructions, presented with focus.',
        theme_color: '#0f0f10',
        background_color: '#0f0f10',
        display: 'standalone',
        display_override: ['fullscreen', 'standalone', 'minimal-ui'],
        orientation: 'landscape',
        start_url: './',
        scope: './',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icon-512-maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,json,woff2}'],
      },
    }),
  ],
  server: {
    host: true,
    https: loadDevCerts(),
    allowedHosts: [
      'skrewt-station.local',
      '.ngrok-free.app',
      '.ngrok-free.dev',
      '.ngrok.io',
    ],
  },
})
