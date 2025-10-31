import {
  isBookDetailsWithIsbn,
  type BookDetails,
  type BookDetailsWithIsbn,
} from "../../types/book";
import { APIError } from "./base";
import { searchGoodreads } from "./goodreads";
import { getBookByIsbnFromGoogleBooks } from "./googlebooks";
import { searchOpenLibraryByQuery } from "./openlibrary";

const cleanupResults = (results: BookDetails[], isbn: string): BookDetailsWithIsbn[] => {
  return results.filter(isBookDetailsWithIsbn).filter((result) => result.isbn13 === isbn);
};

const findFirstMatchWithNonEmptyField = <TField extends keyof BookDetailsWithIsbn>(
  matches: BookDetailsWithIsbn[],
  field: TField
): BookDetailsWithIsbn[TField] | undefined => {
  return matches.find((result) => !!result[field])?.[field];
};

const assertFirstMatchWithNonEmptyField = <TField extends keyof BookDetailsWithIsbn>(
  matches: BookDetailsWithIsbn[],
  field: TField
): BookDetailsWithIsbn[TField] => {
  const match = findFirstMatchWithNonEmptyField(matches, field);
  if (!match) {
    throw new Error(`Could not find book with non-empty ${field}`);
  }
  return match;
};

export const flattenIsbnBooks = (
  goodreads: BookDetailsWithIsbn[],
  openLibrary: BookDetailsWithIsbn[],
  googleBooks: BookDetailsWithIsbn[]
): BookDetailsWithIsbn => {
  // Notice the order: goodreads, openlibrary, googlebooks.
  // This means that if a book is found in multiple sources, the one from goodreads will be used first, then openlibrary, then googlebooks.
  const matches = [...goodreads, ...openLibrary, ...googleBooks];

  if (!matches.length) {
    throw new Error("Could not find book by ISBN");
  }

  return {
    title: assertFirstMatchWithNonEmptyField(matches, "title"),
    authors: assertFirstMatchWithNonEmptyField(matches, "authors"),
    description: findFirstMatchWithNonEmptyField(matches, "description"),
    cover: findFirstMatchWithNonEmptyField(matches, "cover"),
    isbn13: assertFirstMatchWithNonEmptyField(matches, "isbn13"),
    openlibraryWorkId: findFirstMatchWithNonEmptyField(matches, "openlibraryWorkId"),
  };
};

export async function getBookByIsbn(isbn: string): Promise<BookDetailsWithIsbn> {
  try {
    const [goodreads, openLibrary, googleBooks] = await Promise.allSettled([
      searchGoodreads(isbn),
      searchOpenLibraryByQuery(`edition_isbn:${isbn}`),
      getBookByIsbnFromGoogleBooks(isbn),
    ]);

    return flattenIsbnBooks(
      goodreads.status === "fulfilled" ? cleanupResults(goodreads.value, isbn) : [],
      openLibrary.status === "fulfilled" ? cleanupResults(openLibrary.value, isbn) : [],
      googleBooks.status === "fulfilled" ? cleanupResults(googleBooks.value, isbn) : []
    );
  } catch (error) {
    throw new APIError({
      message: "Failed to get books by ISBN",
      code: "ISBN_LOOKUP_ERROR",
      cause: error,
    });
  }
}
