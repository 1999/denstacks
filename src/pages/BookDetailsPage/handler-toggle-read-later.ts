import type { NavigateFunction } from "react-router-dom";
import { StorageService } from "../../services/storage";
import { type BookRecord } from "../../services/database";
import { track as mixpanelTrack } from "../../utils/mixpanel";
import { captureException } from "../../utils/sentry";
import type { Flag } from "../../contexts/FlagContext";
import { conversionToggleReadLater, trackGoogle } from "../../utils/gtag";

type RecentLaterAction = "added" | "removed" | null;

export interface ToggleReadLaterCallbacks {
  setBookRecord: React.Dispatch<React.SetStateAction<BookRecord | null>>;
  setRecentLaterAction: React.Dispatch<React.SetStateAction<RecentLaterAction>>;
  addFlag: (flag: Omit<Flag, "id">) => void;
  navigate: NavigateFunction;
}

export const handleToggleReadLater =
  (storage: StorageService, callbacks: ToggleReadLaterCallbacks) =>
  async (bookRecord: BookRecord, recentLaterAction: RecentLaterAction, reason?: string) => {
    if (recentLaterAction) return;

    const { setBookRecord, setRecentLaterAction, addFlag, navigate } = callbacks;

    try {
      const newLaterState = bookRecord.later === 1 ? 0 : 1;
      await storage.toggleBookReadLater(bookRecord, newLaterState, reason);
      setBookRecord({ ...bookRecord, later: newLaterState });
      setRecentLaterAction(newLaterState === 1 ? "added" : "removed");

      addFlag({
        type: "success",
        title: newLaterState === 0 ? "Book removed from Read Later." : "Book added to Read Later.",
        ...(newLaterState === 1
          ? {
              actions: [
                {
                  content: "Go to Read Later",
                  onClick: () => {
                    navigate("/later");
                  },
                },
              ],
            }
          : {}),
      });

      mixpanelTrack("ToggleBookReadLater");
    } catch (err: unknown) {
      captureException(err);
      addFlag({
        type: "error",
        title: "Failed to mark as read later.",
        description: String(err),
      });
    } finally {
      trackGoogle(conversionToggleReadLater);
    }
  };
