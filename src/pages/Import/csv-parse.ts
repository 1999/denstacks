import type { StorageService } from "../../services/storage";
import { generateSHA1 } from "../../utils/checksum";
import {
  buildNewBookRecordFromBookDetails,
  buildNewBookRecordFromLocalBookRecord,
} from "./builders";
import { AmbiguousResultError, NoMatchError } from "./errors";
import type { BuildReviewRecordParams, DataRow, ImportingStatusProcessedRow } from "./types";
import { findBooksInExternalLibraries, findBooksInLocalDatabase } from "./finders";
import { DEFAULT_LIST_ID, type ReviewRecord } from "../../services/database";

/**
 * Step 1: For every row search books via external APIs and return array of BookDetails.
 * If no findings, this is a "NoMatchError" meaning that we couldn't find a book.
 *
 * Step 2: For each BookDetails object find related BookRecords and ReviewRecords by source in the local database.
 * If more than one finding, this is an "AmbiguousResultError" meaning that there are multiple books in the local database for this row.
 * If no results found, build the BookRecord from scratch.
 * Adjust "read later" and "read" markers based on the row values.
 *
 * Step 3: If the row contains a review, traverse ReviewRecords obtained on Step 2.
 * If any of the records share the same hash, skip the review.
 * Otherwise, build a new ReviewRecord from scratch.
 * Make sure the latest ReviewRecord is marked as "isLatest".
 */
export const importDataRow = async (
  row: DataRow,
  storageService: StorageService,
  deviceId: string,
  buildReviewRecord: (params: BuildReviewRecordParams) => ReviewRecord
): Promise<ImportingStatusProcessedRow> => {
  const output: ImportingStatusProcessedRow = {
    updateBook: false,
    addBook: false,
    skipBook: false,
    addReviews: 0,
    skipReviews: 0,
    updateRecords: [],
  };

  // step 1
  const books = await findBooksInExternalLibraries(row);
  if (!books.length) {
    return {
      ...output,
      error: new NoMatchError(),
    };
  }

  // step 2
  const localBooks = await Promise.all(
    books.map((book) => findBooksInLocalDatabase(storageService, book))
  );

  const nonEmptyLocalBooks = localBooks.filter(({ book, reviews }) => !!book || reviews.length > 0);
  if (nonEmptyLocalBooks.length > 1) {
    return {
      ...output,
      error: new AmbiguousResultError(),
    };
  }

  const nonEmptyBookDetail = books.at(0);
  if (!nonEmptyBookDetail) {
    throw new Error("Unexpected error: no book detail found");
  }

  const localBook = nonEmptyLocalBooks.at(0);
  const bookRecord = localBook
    ? buildNewBookRecordFromLocalBookRecord(localBook, nonEmptyBookDetail, row)
    : buildNewBookRecordFromBookDetails(nonEmptyBookDetail, row);

  const bookRowReadLater = row.readLater ? 1 : 0;
  const bookRowRead = row.isRead ? 1 : 0;

  const currentReadState = bookRecord.lists?.includes(DEFAULT_LIST_ID) ? 1 : 0;
  if (bookRowReadLater !== bookRecord.later || bookRowRead !== currentReadState) {
    output.updateBook = true;

    if (bookRowReadLater !== bookRecord.later) {
      bookRecord.later = bookRowReadLater;
    }

    if (bookRowRead !== currentReadState) {
      bookRecord.lists =
        bookRowRead === 1
          ? [...new Set([...(bookRecord.lists ?? []), DEFAULT_LIST_ID])]
          : (bookRecord.lists ?? []).filter((id) => id !== DEFAULT_LIST_ID);
    }
  }

  if (!localBook || !localBook.book) {
    output.addBook = true;
  }

  if (output.addBook || output.updateBook) {
    output.updateRecords.push(bookRecord);
  } else {
    output.skipBook = true;
  }

  // step 3
  if (row.reviews?.length) {
    for (const reviewItem of row.reviews) {
      const reviewChecksum = await generateSHA1(reviewItem.review);
      const hasSameReview = localBook?.reviews.some((review) => review.checksum === reviewChecksum);

      if (hasSameReview) {
        output.skipReviews++;
      } else {
        output.addReviews++;

        const reviewRecord = buildReviewRecord({
          reviewItem,
          bookRecord,
          reviewChecksum,
          deviceId,
        });
        const updateReviewRecords = [reviewRecord, ...(localBook?.reviews ?? [])];

        updateReviewRecords.sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
        updateReviewRecords.forEach((review, index) => {
          review.isLatest = index === 0 ? 1 : 0;
        });

        output.updateRecords.push(...updateReviewRecords);
      }
    }
  }

  return output;
};
