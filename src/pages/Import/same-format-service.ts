import type { BuildReviewRecordParams, DataRow, ExternalBooksService } from "./types";
import {
  DEFAULT_LIST_ID,
  isLegacyRecordWithSource,
  isRecordWithCustomSource,
  isRecordWithIsbn13,
  type BookRecord,
  type ReviewRecord,
} from "../../services/database";
import { isValidDatabaseSnapshot } from "../../utils/runtime-validators-compiled/runtime-validators";
import { convertSerialisedViewToDatabaseRecord, type SerialisedRecord } from "../../utils/format";
import { extractIsbn13FromArray, type ISBN13 } from "../../utils/isbn";
import type { CustomBookSource, LegacyBookSource } from "../../source";

// backup doesn't contain "rows", but we normalise it to match the rest of the code
export type BackupRow = {
  book: BookRecord | null;
  reviews: ReviewRecord[];
};

const buildIdentifier = (row: BackupRow): ISBN13 | CustomBookSource | LegacyBookSource => {
  const record = row.book || row.reviews[0];
  if (!record) {
    throw new Error("Could not find identifier for book record");
  }

  if (isRecordWithIsbn13(record)) {
    const validIsbn13 = extractIsbn13FromArray([record.isbn13]);

    if (!validIsbn13) {
      throw new Error("Invalid ISBN13 found in backup file");
    }

    return validIsbn13;
  }

  if (isRecordWithCustomSource(record)) {
    return record.customSource;
  }

  if (isLegacyRecordWithSource(record)) {
    return record.source;
  }

  throw new Error("Could not find identifier for backup row");
};

const getBookRecordIdentifier = (book: {
  isbn13?: string;
  customSource?: string;
  source?: string;
}): string => {
  if ("isbn13" in book && book.isbn13) {
    return `isbn13:${book.isbn13}`;
  }

  if ("customSource" in book && book.customSource) {
    return `customSource:${book.customSource}`;
  }

  if ("source" in book && book.source) {
    return `legacySource:${book.source}`;
  }

  throw new Error("Could not find identifier for book record");
};

export abstract class SameFormatService implements ExternalBooksService<BackupRow> {
  private readonly currentDbVersion: number;

  constructor(currentDbVersion: number) {
    this.currentDbVersion = currentDbVersion;
  }

  abstract getInput(): Promise<string>;

  validate(_: unknown): _ is BackupRow[] {
    return true;
  }

  /**
   * Restoring from JSON backup is slightly different compared to other imports.
   * We don't have "rows" in the backup file, but we do have "books" and "reviews".
   * Furthermore, validate() function expects that the input to be a list of valid "rows".
   * Therefore, we validate the JSON data in this function, and then transform it into a list of "rows".
   */
  async parse(text: string): Promise<{ data: BackupRow[]; errors: Pick<Error, "message">[] }> {
    const json = JSON.parse(text);

    if (!isValidDatabaseSnapshot(json)) {
      return {
        data: [],
        errors: [{ message: "Invalid file format" }],
      };
    }

    if (json.dbVersion !== this.currentDbVersion) {
      return {
        data: [],
        errors: [
          {
            message: `Incompatible database version: this file was exported with schema version ${json.dbVersion}, but this device is on version ${this.currentDbVersion}. Please make sure both devices are running the same version of the app.`,
          },
        ],
      };
    }

    const outputMap = new Map<string, BackupRow>();

    for (const serialisedRecord of json.data) {
      const bookIdentifier = getBookRecordIdentifier(serialisedRecord);
      const existingRow = outputMap.get(bookIdentifier);

      if (serialisedRecord.type === "book") {
        if (existingRow?.book) {
          throw new Error("Duplicate book record found in the backup file");
        }

        const bookRecord = convertSerialisedViewToDatabaseRecord<BookRecord>(
          serialisedRecord as SerialisedRecord<BookRecord>
        );

        outputMap.set(bookIdentifier, { book: bookRecord, reviews: existingRow?.reviews ?? [] });
      } else {
        const reviewRecord = convertSerialisedViewToDatabaseRecord<ReviewRecord>(
          serialisedRecord as SerialisedRecord<ReviewRecord>
        );

        outputMap.set(bookIdentifier, {
          book: existingRow?.book ?? null,
          reviews: [...(existingRow?.reviews ?? []), reviewRecord],
        });
      }
    }

    return { data: Array.from(outputMap.values()), errors: [] };
  }

  normaliseRow(row: BackupRow): DataRow {
    return {
      identifier: buildIdentifier(row),
      isRead: row.book?.lists?.includes(DEFAULT_LIST_ID) ?? false,
      readLater: row.book?.later === 1,
      readLaterReason: row.book?.readLaterReason,
      reviews: row.reviews.map((review) => {
        return {
          review: review.review,
          rating: review.rating,
          dateAdded: review.createdAt,
        };
      }),
      dateAdded: row.book?.createdAt,
    };
  }

  buildReviewRecord({
    reviewItem,
    bookRecord,
    reviewChecksum,
    deviceId,
  }: BuildReviewRecordParams): ReviewRecord {
    const baseReview: Omit<ReviewRecord, "isbn13" | "customSource" | "source"> = {
      id: crypto.randomUUID(),
      type: "review" as const,
      title: bookRecord.title,
      authors: bookRecord.authors,
      review: reviewItem.review,
      deviceId,
      isLatest: 0,
      deleted: 0,
      checksum: reviewChecksum,
      ...(reviewItem.rating !== undefined ? { rating: reviewItem.rating } : {}),
      createdAt: reviewItem.dateAdded ?? new Date(),
      updatedAt: new Date(),
    };

    if (isRecordWithIsbn13(bookRecord)) {
      return { ...baseReview, isbn13: bookRecord.isbn13 };
    } else if (isRecordWithCustomSource(bookRecord)) {
      return { ...baseReview, customSource: bookRecord.customSource };
    } else if (isLegacyRecordWithSource(bookRecord)) {
      return { ...baseReview, source: bookRecord.source };
    }

    throw new Error("Unexpected error: book record has no identifier");
  }

  onFinish() {}
}
