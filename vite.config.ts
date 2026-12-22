import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'favicon.ico',
          'icon.svg',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'data/quran_pages.json',
        ],
        manifest: {
          id: '/',
          name: 'تطبيق ومصحف النور والفرقان',
          short_name: 'مصحف النور',
          description: 'تطبيق القرآن الكريم والأذكار والمواقيت الشامل بدون إنترنت - تلاوة صوتية، قراءة برواية حفص، مواقيت الصلاة في مصر، والقبلة.',
          theme_color: '#8C6819',
          background_color: '#1a1816',
          display: 'standalone',
          orientation: 'portrait',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
          shortcuts: [
            {
              name: 'ودجيت مواقيت الصلاة وساعة مصر',
              short_name: 'مواقيت الصلاة',
              description: 'عرض الصلاة القادمة والعد التنازلي أوفلاين',
              url: '/?widget=prayer',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192' }],
            },
            {
              name: 'ودجيت آية اليوم والتدبر',
              short_name: 'آية اليوم',
              description: 'آية اليوم وتدبرها المتجدد بدون إنترنت',
              url: '/?widget=ayah',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192' }],
            },
            {
              name: 'ودجيت أذكار الصباح والمساء',
              short_name: 'الأذكار',
              description: 'تذكير ذكي لأذكار الصباح والمساء أوفلاين',
              url: '/?widget=azkar',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192' }],
            },
            {
              name: 'ودجيت الختمة وسلسلة الأيام',
              short_name: 'الختمة',
              description: 'متابعة نسبة الختمة وسلسلة الأيام المتتالية',
              url: '/?widget=khatmah',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192' }],
            },
            {
              name: 'مصحف النور (تصفح السور والصفحات)',
              short_name: 'المصحف',
              description: 'فتح المصحف الشريف وقراءة الورد بدون إنترنت',
              url: '/?tab=quran',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192' }],
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2,json,mp3}'],
          navigateFallbackDenylist: [/^\/api\//, /^\/audio\//, /\.apk(\?.*)?$/i, /\.mp3(\?.*)?$/i],
          runtimeCaching: [
            {
              urlPattern: /\/audio\/.*\.mp3$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'local-adhan-audio-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/(cdn|server\d+)\.mp3quran\.net\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'mp3quran-audio-cache',
                expiration: {
                  maxEntries: 150,
                  maxAgeSeconds: 60 * 60 * 24 * 60, // 60 days
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/everyayah\.com\/data\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'everyayah-audio-cache',
                expiration: {
                  maxEntries: 300,
                  maxAgeSeconds: 60 * 60 * 24 * 60,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/api\.alquran\.cloud\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'alquran-cloud-api-cache',
                expiration: {
                  maxEntries: 650,
                  maxAgeSeconds: 60 * 60 * 24 * 90, // 90 days
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname || process.cwd(), '.'),
      },
    },
    server: {
      hmr: false,
      ws: false as const,
      watch: null,
    },
  };
});

