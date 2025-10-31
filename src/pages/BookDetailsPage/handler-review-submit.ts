import type { NavigateFunction } from "react-router-dom";
import { StorageService } from "../../services/storage";
import { type BookRecord } from "../../services/database";
import { track as mixpanelTrack } from "../../utils/mixpanel";
import { captureException } from "../../utils/sentry";
import type { Flag } from "../../contexts/FlagContext";
import { conversionAddReview, trackGoogle } from "../../utils/gtag";

export interface SubmitReviewParams {
  bookRecord: BookRecord | null;
  reviewText: string;
  rating: number | undefined;
  navigate: NavigateFunction;
}

export interface SubmitReviewCallbacks {
  setSubmitting: (value: boolean) => void;
  setError: (value: string | null) => void;
  addFlag: (flag: Omit<Flag, "id">) => void;
}

export const handleSubmitReview =
  (storage: StorageService, params: SubmitReviewParams, callbacks: SubmitReviewCallbacks) =>
  async (e: React.FormEvent) => {
    e.preventDefault();

    const { bookRecord, reviewText, rating, navigate } = params;
    const { setSubmitting, setError, addFlag } = callbacks;

    if (!reviewText.trim()) {
      setError("Please enter a review.");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      // Use the actual book authors from the loaded book data, not just the search author
      if (!bookRecord) return;

      await storage.addReview(bookRecord, reviewText.trim(), rating);

      mixpanelTrack("ReviewSubmitted", {
        reviewLength: reviewText.length,
        hasRating: rating !== undefined,
      });

      // Navigate back to home page
      navigate("/reviews");
    } catch (err) {
      captureException(err);
      addFlag({
        type: "error",
        title: "Failed to submit review.",
        description: String(err),
      });
    } finally {
      setSubmitting(false);
      trackGoogle(conversionAddReview);
    }
  };
