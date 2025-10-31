import { StorageService } from "../../services/storage";
import { type ReviewRecord } from "../../services/database";
import { track as mixpanelTrack } from "../../utils/mixpanel";
import { captureException } from "../../utils/sentry";
import type { Flag } from "../../contexts/FlagContext";

export interface DeleteReviewCallbacks {
  addFlag: (flag: Omit<Flag, "id">) => void;
  onSuccess: () => void;
}

export const handleDeleteReview =
  (storage: StorageService, callbacks: DeleteReviewCallbacks) => async (review: ReviewRecord) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;

    const { addFlag, onSuccess } = callbacks;

    try {
      await storage.deleteReview(review);

      addFlag({
        type: "success",
        title: "Your review has been deleted",
      });

      mixpanelTrack("ReviewDeleted");

      // Refresh data
      onSuccess();
    } catch (err) {
      captureException(err);
      addFlag({
        type: "error",
        title: "Failed to delete review",
        description: String(err),
      });
    }
  };
