import pRetry from "p-retry";

const MAX_RETRIES = 3;

export class APIError extends Error {
  public status?: number;
  public code?: string;

  constructor({
    message,
    status,
    code,
    cause,
  }: {
    message: string;
    status?: number;
    code?: string;
    cause?: unknown;
  }) {
    super(message, { cause });
    this.name = "APIError";
    this.status = status;
    this.code = code;
  }
}

export async function fetchWithRetry(url: string, options: RequestInit = {}): Promise<Response> {
  return pRetry(
    async () => {
      const response = await fetch(url, {
        ...options,
        mode: "cors",
        headers: {
          ...options.headers,
        },
      });

      if (!response.ok) {
        throw new APIError({
          message: `HTTP ${response.status}: ${response.statusText}`,
          status: response.status,
          code: "HTTP_ERROR",
        });
      }

      return response;
    },
    {
      retries: MAX_RETRIES,
      // p-retry uses exponential backoff by default
      onFailedAttempt: (error) => {
        console.warn(`Fetch attempt ${error.attemptNumber} failed`);
      },
      shouldRetry: (error) => {
        return error instanceof APIError && error.status !== undefined
          ? error.status === 429 || error.status >= 500
          : false;
      },
    }
  );
}
