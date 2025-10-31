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
import { isValidGoodReadsDataRows } from "../../utils/runtime-validators-compiled/runtime-validators";
import { conversionGoodreadsImport, trackGoogle } from "../../utils/gtag";

export type GoodReadsDataRow = {
  Title: string;
  Author: string;
  ISBN: string;
  ISBN13: string;
  "My Rating": string;
  "Exclusive Shelf": string;
  "My Review": string;
  "Private Notes": string;
  "Date Added": string;
};

const buildReviews = (row: GoodReadsDataRow): DataRowReview[] => {
  if (!row["My Review"]) {
    return [];
  }

  return [
    {
      review: row["My Review"],
      rating: row["My Rating"] !== "0" ? Number(row["My Rating"]) * 2 : undefined,
      dateAdded: row["Date Added"] ? new Date(row["Date Added"]) : undefined,
      privateNote: row["Private Notes"]?.length ? row["Private Notes"] : undefined,
    },
  ];
};

const buildIdentifier = (row: GoodReadsDataRow): ISBN13 | TitleAuthorIdentifier => {
  const isbnIdentifier = row.ISBN13 || row.ISBN;
  if (isbnIdentifier) {
    const validIsbn13 = extractIsbn13FromArray([isbnIdentifier]);

    if (validIsbn13) {
      return validIsbn13;
    }
  }

  return {
    title: row.Title,
    author: row.Author,
  };
};

export class GoodReadsService implements ExternalBooksService<GoodReadsDataRow> {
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

  validate(data: unknown): data is GoodReadsDataRow[] {
    return isValidGoodReadsDataRows(data);
  }

  parse(text: string): Promise<{ data: GoodReadsDataRow[]; errors: Pick<Error, "message">[] }> {
    return new Promise((resolve) => {
      parseCsv<GoodReadsDataRow>(text, {
        header: true,
        skipEmptyLines: true,
        transform(value, field) {
          return field === "ISBN" || field === "ISBN13"
            ? value.trim().replace(/^="/, "").replace(/"$/, "")
            : value.trim();
        },
        complete: resolve,
      });
    });
  }

  normaliseRow(row: GoodReadsDataRow): DataRow {
    return {
      identifier: buildIdentifier(row),
      isRead: row["Exclusive Shelf"] === "read",
      readLater:
        row["Exclusive Shelf"] === "to-read" || row["Exclusive Shelf"] === "currently-reading",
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
      ...(reviewItem.privateNote ? { goodreads: { privateNote: reviewItem.privateNote } } : {}),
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

  onFinish() {
    trackGoogle(conversionGoodreadsImport);
  }
}
