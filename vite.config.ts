/// <reference types="vitest" />
import { sentryVitePlugin } from "@sentry/vite-plugin";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import type { RuntimeCaching } from "workbox-build";

type CoverCacheRule = {
  cacheName: string;
  urlPattern: RegExp;
};

const coverCacheRules: CoverCacheRule[] = [
  {
    cacheName: "openlibrary-covers",
    urlPattern: /^https:\/\/covers\.openlibrary\.org\/b\/id\/.*/i,
  },
  {
    cacheName: "google-books-covers",
    urlPattern: /^https:\/\/books\.google\.com\/books\/content.*/i,
  },
  {
    cacheName: "goodreads-covers",
    urlPattern: /^https:\/\/m\.media-amazon\.com\/images\/.*/i,
  },
];

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const isDev = mode === "development";

  return {
    plugins: [
      tailwindcss(),
      react(),
      sentryVitePlugin({
        org: process.env.SENTRY_ORG,
        project: process.env.SENTRY_PROJECT,
        authToken: process.env.SENTRY_AUTH_TOKEN,
        sourcemaps: {
          assets: ["./dist/**"],
        },
        release: {
          name: process.env.VITE_RELEASE_VERSION || process.env.CF_PAGES_COMMIT_SHA,
          inject: true,
          create: true,
        },
      }),
      VitePWA({
        registerType: "autoUpdate", // Automatically update service worker
        includeAssets: [
          "favicon.ico",
          "favicon-16x16.png",
          "favicon-32x32.png",
          "apple-touch-icon.png",
          "android-chrome-192x192.png",
          "android-chrome-512x512.png",
        ],
        manifest: false, // Use existing manifest.json in /public
        workbox: {
          // Files to precache (app shell)
          // In dev, we don't precache anything to avoid "glob doesn't match" warnings
          globPatterns: isDev ? [] : ["**/*.{js,css,html,ico,png,svg,woff2}"],

          // SPA navigation fallback - serve index.html for all routes
          navigateFallback: "/index.html",
          navigateFallbackDenylist: [
            /^\/api\//, // Exclude API routes if you add any
            /^\/sitemap\.xml$/, // Exclude sitemap
          ],

          // Runtime caching rules
          runtimeCaching: [
            {
              // Google Fonts stylesheets
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: "StaleWhileRevalidate",
              options: {
                cacheName: "google-fonts-stylesheets",
              },
            },
            {
              // Google Fonts webfont files
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: "CacheFirst",
              options: {
                cacheName: "google-fonts-webfonts",
                expiration: {
                  maxEntries: 30,
                  maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
                },
              },
            },
            ...coverCacheRules.map<RuntimeCaching>((rule) => ({
              urlPattern: rule.urlPattern,
              handler: "CacheFirst",
              options: {
                cacheName: rule.cacheName,
                expiration: {
                  maxEntries: 100,
                  maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            })),
          ],

          // Clean up old caches
          cleanupOutdatedCaches: true,

          // Auto-skip waiting and claim clients for automatic updates
          skipWaiting: true,
          clientsClaim: true,
        },
        // Enable in dev mode
        devOptions: {
          enabled: true,
          type: "module", // Required for dev
        },
      }),
    ],
    build: {
      sourcemap: true,
      rollupOptions: {
        output: {
          manualChunks: {
            mxpnl: ["mixpanel-browser/src/loaders/loader-module-core"],
            sntr: ["@sentry/react"],
          },
        },
      },
    },
    test: {
      exclude: ["tests/e2e/**", "node_modules/**", "dist/**"],
    },
  };
});
