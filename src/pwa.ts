import { registerSW } from "virtual:pwa-register";
import { captureException } from "./utils/sentry";

// Register service worker
export const updateSW = registerSW({
  onRegisterError(error: unknown) {
    captureException(error);
  },
});
