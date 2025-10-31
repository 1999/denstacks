/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

// Global types for external APIs
declare global {
  interface ImportMetaEnv {
    readonly VITE_RELEASED_AT: string;
    readonly VITE_RELEASE_VERSION: string;
    readonly VITE_SENTRY_DSN: string;
    readonly VITE_ENVIRONMENT: string;
    readonly VITE_MIXPANEL_PROJECT_TOKEN: string;
    readonly VITE_MIXPANEL_USE_TUNNEL: string;
    readonly VITE_SENTRY_USE_TUNNEL: string;
    readonly VITE_GTAG_ID: string;
  }

  interface Window {
    GOOGLE_BOOKS_API_TOKEN?: string;
  }
}

export {};
