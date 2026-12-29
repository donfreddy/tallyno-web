// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'
import { missingAnalyticsKey } from './app/utils/analytics'

const analyticsProblem = missingAnalyticsKey({
  key: process.env.NUXT_PUBLIC_POSTHOG_KEY,
  vercelEnv: process.env.VERCEL_ENV,
})
if (analyticsProblem) throw new Error(analyticsProblem)

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  app: {
    head: {
      // lang: set per request by plugins/lang.ts.
      titleTemplate: '%s | Tallyno',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#003237' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
    },
  },
  // Tailwind straight through Vite: no component library, the pages only
  // display and copy.
  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },
  routeRules: {
    // App Links (Android) and Universal Links (iOS): with the app installed,
    // a /s/ or /g/ link opens it instead of this site. iOS reads the file
    // only as JSON; both stay public and cacheable.
    '/.well-known/apple-app-site-association': {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600' },
    },
    '/.well-known/assetlinks.json': {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600' },
    },
    '/s/**': { ssr: true },
    '/g/**': { ssr: true },
    // A paper attestation checked by its number: a browser page, never the app.
    '/a/**': { ssr: true },
    // Recaps carry names and amounts: keep them out of search engines, and
    // never leak the token in the Referer when someone follows a link out.
    '/**': {
      headers: {
        'X-Robots-Tag': 'noindex, nofollow',
        'Referrer-Policy': 'no-referrer',
        'X-Content-Type-Options': 'nosniff',
        // Names and amounts must not sit in a shared cache, nor in a frame.
        'Cache-Control': 'private, no-store',
        'Content-Security-Policy': "frame-ancestors 'none'",
        'X-Frame-Options': 'DENY',
      },
    },
  },
  runtimeConfig: {
    // Base URL of the NestJS API (used by the server/ proxy routes).
    // Override with NUXT_API_BASE (or API_BASE_URL at build time).
    apiBase: process.env.API_BASE_URL || 'http://localhost:3000',
    public: {
      // Public origin of this app, for absolute Open Graph URLs.
      siteUrl: 'https://app.tallyno.com',
      // Marketing site: the root of this app redirects there.
      marketingUrl: 'https://tallyno.com',
      // Page analytics (plugins/analytics.client.ts): off while the key is
      // empty. Set NUXT_PUBLIC_POSTHOG_KEY (and NUXT_PUBLIC_POSTHOG_HOST).
      posthogKey: '',
      posthogHost: 'https://us.i.posthog.com',
    },
  },
})
