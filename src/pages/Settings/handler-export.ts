import { StorageService } from "../../services/storage";
import { track as mixpanelTrack } from "../../utils/mixpanel";
import { captureException } from "../../utils/sentry";
import { filePickerOptions } from "./shared";
import { saveFile } from "../../utils/file-io";
import type { Flag } from "../../contexts/FlagContext";

export const handleExport =
  (
    storage: StorageService,
    setIsExportingCallback: (value: boolean) => void,
    addFlag: (flag: Omit<Flag, "id">) => void
  ) =>
  async () => {
    try {
      mixpanelTrack("DataExportStarted");
      setIsExportingCallback(true);

      // Get all records from both stores
      const exportData = await storage.exportAllData();
      const content = JSON.stringify(exportData, null, 2);

      await saveFile(
        content,
        `book-reviews-export-${new Date().toISOString().split("T")[0]}.json`,
        filePickerOptions
      );

      mixpanelTrack("DataExportSuccess");
      await storage.updateMetadataRecord("lastExportedDate", new Date().toISOString());
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      captureException(error);
      mixpanelTrack("DataExportFailed");

      addFlag({
        type: "error",
        title: "Failed to export data",
        description: String(error),
      });
    } finally {
      setIsExportingCallback(false);
    }
  };
