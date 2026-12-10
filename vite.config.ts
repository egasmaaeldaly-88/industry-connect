import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { APP_NAME } from './src/appInfo.ts'
import { withDemoSuffix } from './src/demoInfo.ts'

// Puts the app name (defined once in src/appInfo.ts) into index.html. In the demo build the name
// ends with the demo suffix, and the page asks search engines not to index it.
function appNamePlugin(appName: string, demo: boolean): Plugin {
  return {
      name: 'app-name',
      transformIndexHtml: (html) => ({
        html: html.replaceAll('__APP_NAME__', appName),
        tags: demo
          ? [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex' }, injectTo: 'head' }]
          : [],
      }),
    }
  }

  export default defineConfig(({ mode }) => {
    // `vite build --mode demo` (npm run build:demo). Any other mode is the normal app.
    const demo = mode === 'demo'
    // The installed-app (PWA) name is Arabic-first, like the rest of the manifest.
  const appName = demo ? withDemoSuffix(APP_NAME, 'ar') : APP_NAME
    return {
    plugins: [
      react(),
      appNamePlugin(appName, demo),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
        manifest: {
          name: appName,
          short_name: appName,
          description: 'دليل العارضين في المعرض الصناعي',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          lang: 'ar',
          dir: 'rtl',
          theme_color: '#3F5855',
          background_color: '#E2ECEB',
          icons: [
            { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
            { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          ],
        },
        workbox: {
          // Only the app's own build files are precached (the exhibitor JSON is bundled in them).
          // woff2 = the self-hosted Cairo font, so Arabic and English text look right offline.
          globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest,woff2}'],
          navigateFallback: '/index.html',
          cleanupOutdatedCaches: true,
        },
      }),
    ],
  }
})
