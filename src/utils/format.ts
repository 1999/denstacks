// Utility functions for formatting authors and URLs

import {
  isLegacyRecordWithSource,
  isRecordWithCustomSource,
  isRecordWithIsbn13,
  type BookRecord,
  type ReviewRecord,
} from "../services/database";
import {
  getGoogleBooksVolumeId,
  getOpenLibraryWorkId,
  isBookSourceGoogleBooks,
  isBookSourceOpenLibraryWork,
} from "../source";
import { extractIsbn13FromArray } from "./isbn";

export type SerialisedRecord<
  TRecord extends { createdAt: Date; updatedAt: Date; [key: string]: unknown },
> = Omit<TRecord, "createdAt" | "updatedAt" | "isbn13"> & {
  createdAt: string;
  updatedAt: string;
  isbn13?: string;
};

/**
 * Format array of authors for display
 * Example: ["Jane Doe", "John Smith"] → "Jane Doe & John Smith"
 * Example: ["Jane Doe", "John Smith", "Bob Wilson"] → "Jane Doe, John Smith & Bob Wilson"
 */
export function formatAuthors(authors: string[]): string {
  if (authors.length === 0) {
    return "Unknown Author";
  }

  if (authors.length === 1) {
    return authors[0];
  }

  if (authors.length === 2) {
    return `${authors[0]} & ${authors[1]}`;
  }

  // For 3 or more authors: "Author1, Author2 & Author3"
  const lastAuthor = authors[authors.length - 1];
  const otherAuthors = authors.slice(0, -1);
  return `${otherAuthors.join(", ")} & ${lastAuthor}`;
}

/**
 * Generate URL for a book record (supports both new and legacy formats)
 */
export const generateBookUrl = (record: BookRecord | ReviewRecord): string => {
  if (isRecordWithIsbn13(record)) {
    return `/isbn13/${record.isbn13}`;
  }

  if (isRecordWithCustomSource(record)) {
    return `/alt/${record.customSource}`;
  }

  if (isLegacyRecordWithSource(record)) {
    if (isBookSourceOpenLibraryWork(record.source)) {
      return `/o/${getOpenLibraryWorkId(record.source)}`;
    }

    if (isBookSourceGoogleBooks(record.source)) {
      return `/g/${getGoogleBooksVolumeId(record.source)}`;
    }
  }

  throw new Error(`Invalid record: no valid identifier found`);
};

export const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat("en-AU", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
};

export const convertDatabaseRecordToSerialisedView = <
  TRecord extends { createdAt: Date; updatedAt: Date },
>(
  record: TRecord
): SerialisedRecord<TRecord> => {
  return {
    ...record,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
};

export const convertSerialisedViewToDatabaseRecord = <TRecord extends BookRecord | ReviewRecord>(
  record: SerialisedRecord<TRecord>
): TRecord => {
  const createdAtCandidate = new Date(record.createdAt);
  const createdAt = isNaN(createdAtCandidate.getTime()) ? new Date() : createdAtCandidate;

  const updatedAtCandidate = new Date(record.updatedAt);
  const updatedAt = isNaN(updatedAtCandidate.getTime()) ? new Date() : updatedAtCandidate;

  const isbn13 = record.isbn13 ? extractIsbn13FromArray([record.isbn13]) : null;

  return {
    ...record,
    createdAt,
    updatedAt,
    ...(isbn13 ? { isbn13 } : {}),
  } as TRecord;
};
