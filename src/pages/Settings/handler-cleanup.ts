import { StorageService } from "../../services/storage";
import { track as mixpanelTrack } from "../../utils/mixpanel";
import { captureException } from "../../utils/sentry";
import type { Flag } from "../../contexts/FlagContext";

export const handleCleanup =
  (
    storage: StorageService,
    addFlag: (flag: Omit<Flag, "id">) => void,
    setIsCleanedUp: (value: boolean) => void
  ) =>
  async () => {
    const confirmed = window.confirm(
      "Are you sure you want to clean up the database? This will permanently delete all your books and reviews. This action cannot be undone."
    );

    if (!confirmed) {
      return;
    }

    try {
      mixpanelTrack("DatabaseCleanupStarted");
      await storage.cleanupDataRecords();
      mixpanelTrack("DatabaseCleanupSuccess");

      setIsCleanedUp(true);
      addFlag({ type: "success", title: "Database cleaned up successfully." });
    } catch (error) {
      captureException(error);
      mixpanelTrack("DatabaseCleanupFailed");

      addFlag({
        type: "error",
        title: "Failed to clean up database",
        description: String(error),
      });
    }
  };
