import { searchByQuery } from "../../services/api/search-query";
import {
  getEditionFromOpenLibrary,
  getMatchingTitleOpenLibraryEditionByWorkId,
} from "../../services/api/openlibrary";
import type { MaybeBookWithReviews, StorageService } from "../../services/storage";
import {
  isBookDetailsWithIsbn,
  isBookDetailsWithCustomSource,
  type BookDetails,
} from "../../types/book";
import type { DataRow } from "./types";
import { isValidIsbn13 } from "../../utils/isbn";
import { isBookSourceOpenLibraryWork, isCustomBookSource } from "../../source";
import { getBookByIsbn } from "../../services/api/search-isbn";
import { getBookByCustomSource } from "../../services/api/search-custom-source";

const getBookDetailsIdentifier = (book: BookDetails): string => {
  if (isBookDetailsWithIsbn(book)) {
    return book.isbn13;
  }

  if (isBookDetailsWithCustomSource(book)) {
    return book.customSource;
  }

  throw new Error("Unexpected book identifier: neither ISBN nor custom source is available");
};

/**
 * The goal is to find BookDetails objects for each CSV row.
 * We should match either by ISBN or by title.
 * Now prioritizes ISBN13 from the CSV if available.
 */
export const findBooksInExternalLibraries = async (row: DataRow): Promise<BookDetails[]> => {
  if (typeof row.identifier === "string") {
    if (isValidIsbn13(row.identifier)) {
      return [await getBookByIsbn(row.identifier)];
    }

    if (isCustomBookSource(row.identifier)) {
      return [await getBookByCustomSource(row.identifier)];
    }

    if (isBookSourceOpenLibraryWork(row.identifier)) {
      const match = await getMatchingTitleOpenLibraryEditionByWorkId(row.identifier);
      if (!match) {
        throw new Error("No matching OpenLibrary edition found for work id");
      }

      return match.isbn13
        ? [await getBookByIsbn(match.isbn13)]
        : [await getEditionFromOpenLibrary(match.edition)];
    }

    throw new Error("Unknown row identifier type");
  }

  // Fall back to title search
  const title = row.identifier.title.toLocaleLowerCase();
  const searchResults = await searchByQuery(title);
  const matchingResults = searchResults.filter((result) =>
    result.title.toLowerCase().includes(title)
  );

  const output: BookDetails[] = [];
  const bookIdentifiers = new Set<string>();

  for (const book of matchingResults) {
    const bookIdentifier = getBookDetailsIdentifier(book);
    if (bookIdentifiers.has(bookIdentifier)) {
      continue;
    } else {
      bookIdentifiers.add(bookIdentifier);
      output.push(book);
    }
  }

  return output;
};

const isEmptyBookWithReviews = (book: MaybeBookWithReviews) => !book.book && !book.reviews.length;

/** Subset of StorageService methods needed by findBooksInLocalDatabase */
export type FinderStorageService = Pick<
  StorageService,
  "getBookAndReviewsByIsbn13" | "getBookAndReviewsByCustomSource" | "getBookAndReviewsByOlid"
>;

/** Returns primary result if non-empty, otherwise falls back to OLID result, otherwise returns primary */
const withOlidFallback = (
  primary: MaybeBookWithReviews,
  olidResult: MaybeBookWithReviews | null
): MaybeBookWithReviews => {
  if (!isEmptyBookWithReviews(primary)) return primary;
  if (olidResult && !isEmptyBookWithReviews(olidResult)) return olidResult;
  return primary;
};

export const findBooksInLocalDatabase = async (
  storageService: FinderStorageService,
  book: BookDetails
): Promise<MaybeBookWithReviews> => {
  const olidResult = book.openlibraryWorkId
    ? await storageService.getBookAndReviewsByOlid(book.openlibraryWorkId)
    : null;

  if (isBookDetailsWithIsbn(book)) {
    const result = await storageService.getBookAndReviewsByIsbn13(book.isbn13);
    return withOlidFallback(result, olidResult);
  }

  if (isBookDetailsWithCustomSource(book)) {
    const result = await storageService.getBookAndReviewsByCustomSource(book.customSource);
    return withOlidFallback(result, olidResult);
  }

  throw new Error("Unexpected book type");
};
