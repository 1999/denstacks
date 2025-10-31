import type { CustomBookSource } from "../source";
import type { ISBN13 } from "../utils/isbn";

type BaseBookDetails = {
  title: string;
  authors: string[];
  description?: string;
  cover?: string; // URL
  openlibraryWorkId?: string;
};

// New types with ISBN13 as primary identifier
export type BookDetailsWithIsbn = BaseBookDetails & {
  isbn13: ISBN13;
};

// New types with custom source (for books without ISBN)
export type BookDetailsWithCustomSource = BaseBookDetails & {
  customSource: CustomBookSource;
};

// Union of all book detail types
export type BookDetails = BookDetailsWithIsbn | BookDetailsWithCustomSource;

// New type guards
export const isBookDetailsWithIsbn = (book: BookDetails): book is BookDetailsWithIsbn => {
  return "isbn13" in book && typeof book.isbn13 === "string";
};

export const isBookDetailsWithCustomSource = (
  book: BookDetails
): book is BookDetailsWithCustomSource => {
  return "customSource" in book && typeof book.customSource === "string";
};
