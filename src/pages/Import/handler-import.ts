import { type BookRecord, type ReviewRecord } from "../../services/database";
import { track as mixpanelTrack } from "../../utils/mixpanel";
import { captureException } from "../../utils/sentry";
import type { ExternalBooksService, ImportingStatus } from "./types";
import { importDataRow } from "./csv-parse";
import { FlagImportError } from "./errors";
import type { StorageService } from "../../services/storage";
import type { Flag } from "../../contexts/FlagContext";

export type ImportEvents = {
  start: string;
  success: string;
  fail: string;
};

type HandleImportParams<TRow> = {
  storage: StorageService;
  deviceId: string;
  setIsImporting: (value: boolean) => void;
  setImportingStatus: (
    value: ImportingStatus | null | ((prev: ImportingStatus | null) => ImportingStatus | null)
  ) => void;
  addFlag: (flag: Omit<Flag, "id">) => void;
  events: ImportEvents;
  externalService: ExternalBooksService<TRow>;
};

export async function handleImport<TRow>({
  storage,
  deviceId,
  setIsImporting,
  setImportingStatus,
  addFlag,
  events,
  externalService,
}: HandleImportParams<TRow>): Promise<void> {
  setIsImporting(true);
  setImportingStatus(null);
  mixpanelTrack(events.start);

  try {
    let exportFileText: string;
    try {
      exportFileText = await externalService.getInput();
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }

      captureException(err);
      addFlag({
        type: "error",
        title: "Failed to choose file",
        description: "Operating system failed to provide a file handle",
      });

      return;
    }

    const { data, errors } = await externalService.parse(exportFileText);

    if (errors.length) {
      throw new FlagImportError(
        "Failed to parse file",
        errors.map((error) => error.message).join("\n")
      );
    }

    if (!externalService.validate(data)) {
      throw new FlagImportError("Invalid file", "Imported file doesn't contain valid data.");
    }

    setImportingStatus(() => ({ totalRows: data.length, processedRows: [] }));

    const updateRecords: (BookRecord | ReviewRecord)[] = [];

    for (const row of data) {
      const dataRow = externalService.normaliseRow(row);

      try {
        const processedRowResult = await importDataRow(
          dataRow,
          storage,
          deviceId,
          externalService.buildReviewRecord.bind(externalService.buildReviewRecord)
        );

        setImportingStatus((prev) => ({
          totalRows: data.length,
          processedRows: prev?.processedRows
            ? [
                ...prev.processedRows,
                {
                  row: dataRow,
                  result: processedRowResult,
                },
              ]
            : [
                {
                  row: dataRow,
                  result: processedRowResult,
                },
              ],
        }));

        updateRecords.push(...processedRowResult.updateRecords);
      } catch (err) {
        setImportingStatus((prev) => ({
          totalRows: data.length,
          processedRows: prev?.processedRows
            ? [
                ...prev.processedRows,
                {
                  row: dataRow,
                  result: err instanceof Error ? err : new Error(String(err)),
                },
              ]
            : [
                {
                  row: dataRow,
                  result: err instanceof Error ? err : new Error(String(err)),
                },
              ],
        }));
      }
    }

    await storage.importPreparedData(updateRecords);
    await storage.updateMetadataRecord("lastSharedImportDate", new Date().toISOString());

    mixpanelTrack(events.success, {
      totalRows: data.length,
      updateRecords: updateRecords.length,
    });
  } catch (err) {
    if (!(err instanceof FlagImportError)) {
      captureException(err);
    }

    mixpanelTrack(events.fail);

    const flagTitle = err instanceof FlagImportError ? err.flagTitle : "Failed to import data";
    const flagDescription = err instanceof FlagImportError ? err.flagDescription : String(err);

    addFlag({
      type: "error",
      title: flagTitle,
      description: flagDescription,
    });
  } finally {
    setIsImporting(false);
  }
}
