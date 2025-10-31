import {
  isBookDetailsWithIsbn,
  isBookDetailsWithCustomSource,
  type BookDetails,
} from "../../types/book";
import type { BookRecord } from "../../services/database";
import type { DataRow } from "./types";
import type { MaybeBookWithReviews } from "../../services/storage";

/**
 * Build a new book record from book details (new format)
 */
export const buildNewBookRecordFromBookDetails = (book: BookDetails, row: DataRow): BookRecord => {
  const baseRecord = {
    id: crypto.randomUUID(),
    type: "book" as const,
    title: book.title,
    authors: book.authors,
    createdAt: new Date(),
    updatedAt: new Date(),
    read: row.isRead ? 1 : 0,
    later: row.readLater ? 1 : 0,
    summary: book.description,
    cover: book.cover,
  };

  // Use ISBN13 if available, otherwise use customSource
  if (isBookDetailsWithIsbn(book)) {
    return {
      ...baseRecord,
      isbn13: book.isbn13,
    };
  }

  if (isBookDetailsWithCustomSource(book)) {
    return {
      ...baseRecord,
      customSource: book.customSource,
    };
  }

  throw new Error("Unexpected error: book has neither ISBN13 nor custom source");
};

export const buildNewBookRecordFromLocalBookRecord = (
  { book, reviews }: MaybeBookWithReviews,
  bookDetails: BookDetails,
  row: DataRow
): BookRecord => {
  if (!book && !reviews.length) {
    throw new Error("Unexpected error: no book and reviews found");
  }

  if (book) {
    return book;
  }

  // Get identifier from existing reviews
  const firstReview = reviews.at(0);
  if (!firstReview) {
    throw new Error("Unexpected error: no reviews found");
  }

  const baseRecord = {
    id: crypto.randomUUID(),
    type: "book" as const,
    title: bookDetails.title,
    authors: bookDetails.authors,
    createdAt: new Date(),
    updatedAt: new Date(),
    read: row.isRead ? 1 : 0,
    later: row.readLater ? 1 : 0,
    summary: bookDetails.description,
    cover: bookDetails.cover,
  };

  // Copy identifier from existing review
  if ("isbn13" in firstReview && firstReview.isbn13) {
    return { ...baseRecord, isbn13: firstReview.isbn13 };
  }

  if ("customSource" in firstReview && firstReview.customSource) {
    return { ...baseRecord, customSource: firstReview.customSource };
  }

  if ("source" in firstReview && firstReview.source) {
    return { ...baseRecord, source: firstReview.source };
  }

  throw new Error("Unexpected error: first review has no identifier");
};
