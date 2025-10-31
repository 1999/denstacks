export type SyncConnectionState =
  | "idle"
  | "gathering"
  | "connecting"
  | "connected"
  | "transferring"
  | "completed"
  | "failed"
  | "timeout";

export const STUN_SERVERS = {
  iceServers: [{ urls: "stun:stun.cloudflare.com:3478" }],
};

/**
 * Extracts an error message from a fetch response if it contains a JSON body with an "error" field.
 */
export async function getErrorMessage(response: Response, defaultMessage: string): Promise<string> {
  if (response.ok) return defaultMessage;
  try {
    const data = await response.json();
    if (data && typeof data === "object" && "error" in data && typeof data.error === "string") {
      return data.error;
    }
  } catch {
    // Ignore JSON parsing errors
  }
  return defaultMessage;
}
