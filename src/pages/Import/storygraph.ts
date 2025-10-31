import { parse as parseCsv } from "papaparse";
import type {
  BuildReviewRecordParams,
  DataRow,
  DataRowReview,
  ExternalBooksService,
} from "./types";
import { openFile } from "../../utils/file-io";
import {
  isLegacyRecordWithSource,
  isRecordWithCustomSource,
  isRecordWithIsbn13,
  type ReviewRecord,
} from "../../services/database";
import { extractIsbn13FromArray, type ISBN13 } from "../../utils/isbn";
import type { TitleAuthorIdentifier } from "../../utils/import";
import { isValidStorygraphDataRows } from "../../utils/runtime-validators-compiled/runtime-validators";

export type StorygraphDataRow = {
  Title: string;
  Authors: string;
  "ISBN/UID": string;
  "Read Status": string;
  "Date Added": string;
  "Star Rating": string;
  Review: string;
};

const cleanupReview = (review: string): string => {
  const element = document.createElement("div");
  element.innerHTML = review;
  return element.innerText;
};

const buildReviews = (row: StorygraphDataRow): DataRowReview[] => {
  if (!row.Review) {
    return [];
  }

  return [
    {
      review: cleanupReview(row.Review),
      rating: row["Star Rating"].length ? Number(row["Star Rating"]) * 2 : undefined,
      dateAdded: row["Date Added"] ? new Date(row["Date Added"]) : undefined,
    },
  ];
};

const buildIdentifier = (row: StorygraphDataRow): ISBN13 | TitleAuthorIdentifier => {
  if (row["ISBN/UID"]) {
    const validIsbn13 = extractIsbn13FromArray([row["ISBN/UID"]]);

    if (validIsbn13) {
      return validIsbn13;
    }
  }

  return {
    title: row.Title,
    author: row.Authors,
  };
};

export class StorygraphService implements ExternalBooksService<StorygraphDataRow> {
  async getInput(): Promise<string> {
    const file = await openFile({
      startIn: "downloads",
      types: [
        {
          description: "Goodreads export CSV",
          accept: {
            "text/csv": [".csv"],
          },
        },
      ],
    });

    return await file.text();
  }

  validate(data: unknown): data is StorygraphDataRow[] {
    return isValidStorygraphDataRows(data);
  }

  parse(text: string): Promise<{ data: StorygraphDataRow[]; errors: Pick<Error, "message">[] }> {
    return new Promise((resolve) => {
      parseCsv<StorygraphDataRow>(text, {
        header: true,
        skipEmptyLines: true,
        transform(value) {
          return value.trim();
        },
        complete: resolve,
      });
    });
  }

  normaliseRow(row: StorygraphDataRow): DataRow {
    return {
      identifier: buildIdentifier(row),
      isRead: row["Read Status"] === "read",
      readLater: row["Read Status"] !== "read",
      reviews: buildReviews(row),
      dateAdded: row["Date Added"] ? new Date(row["Date Added"]) : undefined,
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
