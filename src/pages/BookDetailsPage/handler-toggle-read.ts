import type { NavigateFunction } from "react-router-dom";
import { StorageService } from "../../services/storage";
import { DEFAULT_LIST_ID, type BookRecord } from "../../services/database";
import { track as mixpanelTrack } from "../../utils/mixpanel";
import { captureException } from "../../utils/sentry";
import type { Flag } from "../../contexts/FlagContext";
import { conversionToggleRead, trackGoogle } from "../../utils/gtag";

type RecentReadAction = "read" | "unread" | null;

export interface ToggleReadCallbacks {
  setBookRecord: React.Dispatch<React.SetStateAction<BookRecord | null>>;
  setRecentReadAction: React.Dispatch<React.SetStateAction<RecentReadAction>>;
  addFlag: (flag: Omit<Flag, "id">) => void;
  navigate: NavigateFunction;
}

export const handleToggleRead =
  (storage: StorageService, callbacks: ToggleReadCallbacks) =>
  async (bookRecord: BookRecord, recentReadAction: RecentReadAction) => {
    if (recentReadAction) return;

    const { setBookRecord, setRecentReadAction, addFlag, navigate } = callbacks;

    try {
      const isCurrentlyRead = bookRecord.lists?.includes(DEFAULT_LIST_ID) ?? false;
      const newReadState: 0 | 1 = isCurrentlyRead ? 0 : 1;
      if (isCurrentlyRead) {
        await storage.removeBookFromList(bookRecord, DEFAULT_LIST_ID);
      } else {
        await storage.addBookToList(bookRecord, DEFAULT_LIST_ID);
      }

      const updatedBook: BookRecord = {
        ...bookRecord,
        lists:
          newReadState === 1
            ? [...new Set([...(bookRecord.lists ?? []), DEFAULT_LIST_ID])]
            : (bookRecord.lists ?? []).filter((id) => id !== DEFAULT_LIST_ID),
      };

      if (newReadState === 1) {
        await storage.toggleBookReadLater(updatedBook, 0);
      }

      setBookRecord(updatedBook);
      setRecentReadAction(newReadState === 1 ? "read" : "unread");

      addFlag({
        type: "success",
        title: newReadState === 1 ? "Book marked as read." : "Book marked as unread.",
        description:
          newReadState === 1
            ? "It is now available in your library."
            : "It has been removed from your library.",
        ...(newReadState === 1
          ? {
              actions: [
                {
                  content: "Go to library",
                  onClick: () => {
                    navigate("/");
                  },
                },
              ],
            }
          : {}),
      });

      mixpanelTrack("ToggleBookRead");
    } catch (err) {
      captureException(err);
      addFlag({
        type: "error",
        title: "Failed to mark as read.",
        description: String(err),
      });
    } finally {
      trackGoogle(conversionToggleRead);
    }
  };
