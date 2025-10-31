let queue: Promise<typeof import("@sentry/react")> | null = null;

const errorHandler = (message: string) => (err: unknown) => {
  console.error(message, err);
  queue = null; // Reset so guard clauses work properly
  throw err;
};

export const init = () => {
  queue = import("@sentry/react")
    .then((sentryClient) => {
      const isLocal = import.meta.env.VITE_ENVIRONMENT === "local";
      const shouldTunnel = import.meta.env.VITE_SENTRY_USE_TUNNEL === "true";

      sentryClient.init({
        dsn: import.meta.env.VITE_SENTRY_DSN,
        release: import.meta.env.VITE_RELEASE_VERSION,
        environment: import.meta.env.VITE_ENVIRONMENT,
        sendDefaultPii: true,
        debug: isLocal,
        enabled: !isLocal,
        ...(shouldTunnel ? { tunnel: "/proxy-sntr/monitor" } : {}),
      });

      return sentryClient;
    })
    .catch(errorHandler("Failed to initialize Sentry"));
};

export const setUser = (deviceId: string, meta: Record<string, unknown>) => {
  if (!queue) {
    throw new Error("Sentry not initialized");
  }

  queue = queue
    .then((sentryClient) => {
      sentryClient.setUser({ id: deviceId, ...meta });
      return sentryClient;
    })
    .catch(errorHandler("Failed to set user"));
};

export const captureMessage = (
  ...args: Parameters<typeof import("@sentry/react").captureMessage>
): void => {
  if (!queue) {
    throw new Error("Sentry not initialized");
  }

  queue = queue
    .then((sentryClient) => {
      sentryClient.captureMessage(...args);
      return sentryClient;
    })
    .catch(errorHandler("Failed to capture message"));
};

export const captureException = (
  ...args: Parameters<typeof import("@sentry/react").captureException>
): void => {
  if (!queue) {
    throw new Error("Sentry not initialized");
  }

  queue = queue
    .then((sentryClient) => {
      sentryClient.captureException(...args);
      return sentryClient;
    })
    .catch(errorHandler("Failed to capture exception"));
};
