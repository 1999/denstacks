import * as Sentry from "@sentry/cloudflare";
import { wrapRequestHandler } from "@sentry/cloudflare/request";
import { VITE_RELEASE_VERSION } from "./version";

type HandlerFactory = (callback: PagesFunction<Env>) => PagesFunction<Env>;

export class CloudflareWorkerError extends Error {
  public statusCode: number;
  public shouldReport: boolean;

  constructor({
    message,
    statusCode,
    cause,
    shouldReport,
  }: {
    message: string;
    statusCode: number;
    shouldReport: boolean;
    cause?: unknown;
  }) {
    super(message, { cause });
    this.name = "CloudflareWorkerError";
    this.statusCode = statusCode;
    this.shouldReport = shouldReport;
  }
}

export const cloudflareWorkerHandler: HandlerFactory = (callback) => (context) => {
  return wrapRequestHandler(
    {
      options: {
        dsn: context.env.VITE_SENTRY_DSN,
        release: VITE_RELEASE_VERSION,
      },
      request: context.request,
      context,
    },
    async () => {
      try {
        return await callback(context);
      } catch (error) {
        if (error instanceof CloudflareWorkerError) {
          if (error.shouldReport) {
            Sentry.captureException(error.cause ?? error);
          }

          return new Response(JSON.stringify({ error: error.message }), {
            status: error.statusCode,
            headers: { "Content-Type": "application/json" },
          });
        }

        throw error;
      }
    }
  );
};
