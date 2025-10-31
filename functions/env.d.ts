declare namespace Cloudflare {
  interface Env {
    // Goodreads Secrets
    GOODREADS_JWT: string;
    GOODREADS_SESSION_COOKIES: string;

    // App Environment
    VITE_RELEASE_VERSION: string;
    VITE_SENTRY_DSN: string;
    VITE_ENVIRONMENT: string;
    VITE_RELEASED_AT: string;
    VITE_MIXPANEL_PROJECT_TOKEN: string;
    VITE_MIXPANEL_USE_TUNNEL: string;
    VITE_SENTRY_USE_TUNNEL: string;
  }
}
