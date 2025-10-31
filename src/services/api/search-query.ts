import {
  type BookDetails,
  type BookDetailsWithIsbn,
  isBookDetailsWithIsbn,
} from "../../types/book";
import { type ISBN13 } from "../../utils/isbn";
import { APIError } from "./base";
import { searchGoodreads } from "./goodreads";
import { searchGoogleBooks } from "./googlebooks";
import { searchOpenLibraryByQuery } from "./openlibrary";
import { flattenIsbnBooks } from "./search-isbn";

type DataSource = "goodreads" | "openlibrary" | "googlebooks";

const MAX_RESULTS = 10;

const groupResultsBySource = (
  goodreadsResults: BookDetailsWithIsbn[],
  openLibraryResults: BookDetails[],
  googleBooksResults: BookDetails[]
): BookDetails[] => {
  const groupedResults: BookDetails[] = [];
  const groupedResultsByIsbn: Record<ISBN13, Record<DataSource, BookDetailsWithIsbn[]>> = {};

  const maxResults = Math.max(
    goodreadsResults.length,
    openLibraryResults.length,
    googleBooksResults.length
  );

  for (let i = 0; i < maxResults; i++) {
    for (const searchResultItem of [
      { dataSource: "goodreads" as DataSource, item: goodreadsResults.at(i) },
      { dataSource: "openlibrary" as DataSource, item: openLibraryResults.at(i) },
      { dataSource: "googlebooks" as DataSource, item: googleBooksResults.at(i) },
    ]) {
      if (searchResultItem.item) {
        if (isBookDetailsWithIsbn(searchResultItem.item)) {
          groupedResultsByIsbn[searchResultItem.item.isbn13] =
            groupedResultsByIsbn[searchResultItem.item.isbn13] ?? {};
          groupedResultsByIsbn[searchResultItem.item.isbn13][searchResultItem.dataSource] =
            groupedResultsByIsbn[searchResultItem.item.isbn13][searchResultItem.dataSource] ?? [];
          groupedResultsByIsbn[searchResultItem.item.isbn13][searchResultItem.dataSource].push(
            searchResultItem.item
          );
        } else {
          groupedResults.push(searchResultItem.item);
        }
      }
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- we don't need the ISBN
  Object.entries(groupedResultsByIsbn).forEach(([_, results]) => {
    const book = flattenIsbnBooks(
      results.goodreads ?? [],
      results.openlibrary ?? [],
      results.googlebooks ?? []
    );

    groupedResults.push(book);
  });

  return groupedResults;
};

const calculateWeight = (book: BookDetails, searchQuery: string): number => {
  const bookTitle = book.title.trim().toLowerCase();
  const bookAuthors = book.authors.map((author) => author.trim().toLowerCase());
  const bookDescription = book.description?.trim().toLowerCase();
  const normalisedSearchQuery = searchQuery.trim().toLowerCase();
  let weight = 0;

  if (isBookDetailsWithIsbn(book)) {
    if (book.isbn13 === searchQuery) {
      weight += 100;
    }
  }

  if (bookTitle === normalisedSearchQuery) {
    weight += 50;
  }

  [
    { criteria: bookTitle.includes(normalisedSearchQuery), weight: 5 },
    { criteria: bookAuthors.some((author) => author === normalisedSearchQuery), weight: 10 },
    { criteria: bookAuthors.some((author) => author.includes(normalisedSearchQuery)), weight: 2 },
    { criteria: bookDescription !== undefined, weight: 1 },
    { criteria: book.cover !== undefined, weight: 1 },
    { criteria: bookDescription?.includes(normalisedSearchQuery), weight: 2 },
  ].forEach(({ criteria, weight: itemWeight }) => {
    if (criteria) {
      weight += itemWeight;
    }
  });

  return weight;
};

const rankByRelevance = (groupedResults: BookDetails[], searchQuery: string): BookDetails[] => {
  return groupedResults
    .map((book) => {
      return {
        book,
        weight: calculateWeight(book, searchQuery),
      };
    })
    .sort((a, b) => {
      return b.weight - a.weight;
    })
    .map((item) => item.book);
};

export async function searchByQuery(query: string): Promise<BookDetails[]> {
  try {
    // Search all APIs concurrently
    const [goodreads, openLibrary, googleBooks] = await Promise.allSettled([
      searchGoodreads(query),
      searchOpenLibraryByQuery(query),
      searchGoogleBooks(query),
    ]);

    const goodreadsResults = goodreads.status === "fulfilled" ? goodreads.value : [];
    const openLibraryResults = openLibrary.status === "fulfilled" ? openLibrary.value : [];
    const googleBooksResults = googleBooks.status === "fulfilled" ? googleBooks.value : [];
    const groupedResults = groupResultsBySource(
      goodreadsResults,
      openLibraryResults,
      googleBooksResults
    );

    const rankedResults = rankByRelevance(groupedResults, query);

    return rankedResults.slice(0, MAX_RESULTS);
  } catch (error) {
    throw new APIError({
      message: "Failed to search book databases",
      code: "SEARCH_ERROR",
      cause: error,
    });
  }
}
