import { type BookDetails } from "../../types/book";
import { extractIsbn13FromArray, type ISBN13 } from "../../utils/isbn";
import {
  getOpenLibraryEditionId,
  getOpenLibraryWorkId,
  type BookSourceOpenLibraryEdition,
  type BookSourceOpenLibraryWork,
} from "../../source";
import { APIError, fetchWithRetry } from "./base";

// OpenLibrary edition info for ISBN extraction
type OpenLibraryEdition = {
  key: string;
  title?: string;
  isbn?: string[];
};

type OpenLibrarySearchResponseItem = {
  title: string;
  description?: string;
  author_name?: string[];
  key: string; // contains "/works/OL123456W"
  first_publish_year?: number;
  isbn?: string[];
  cover_i?: number;
  editions?: {
    numFound: number;
    start: number;
    docs: OpenLibraryEdition[];
  };
};

interface OpenLibrarySearchResponse {
  docs: OpenLibrarySearchResponseItem[];
  numFound: number;
  start: number;
}

type OpenLibraryEditionEntry = {
  key: string; // e.g., "/books/OL60598620M"
  title: string;
  works: Array<{ key: string }>;
  type: { key: string };
  publishers?: string[];
  publish_date?: string;
  authors?: Array<{ key: string }>;
  covers?: number[];
  isbn_13?: string[];
  isbn_10?: string[];
  languages?: Array<{ key: string }>;
  number_of_pages?: number;
  physical_format?: string;
  description?: string | { type: string; value: string };
  translation_of?: string;
  translated_from?: Array<{ key: string }>;
  source_records?: string[];
  identifiers?: Record<string, string[]>;
  lc_classifications?: string[];
  oclc_numbers?: string[];
  dewey_decimal_class?: string[];
  subjects?: string[];
  full_title?: string;
  edition_name?: string;
  copyright_date?: string;
  publish_places?: string[];
  contributors?: Array<{ role: string; name: string }>;
  first_sentence?: { type: string; value: string };
  notes?: { type: string; value: string };
  physical_dimensions?: string;
  pagination?: string;
  lccn?: string[];
  local_id?: string[];
  ocaid?: string;
  latest_revision: number;
  revision: number;
  created: { type: string; value: string };
  last_modified: { type: string; value: string };
};

type OpenLibraryEditionResponse = {
  links: {
    self: string;
    work: string;
  };
  size: number;
  entries: OpenLibraryEditionEntry[];
};

interface OpenLibraryWorkResponse {
  title: string;
  key: string;
  authors?: Array<{
    author: {
      key: string;
    };
    type?: {
      key: string;
    };
  }>;
  description?: string | { value: string };
  covers?: number[];
  subjects?: string[];
  subject_places?: string[];
  subject_people?: string[];
  subject_times?: string[];
  latest_revision?: number;
  revision?: number;
  created?: {
    type: string;
    value: string;
  };
  last_modified?: {
    type: string;
    value: string;
  };
  type: string;
}

async function fetchFromOpenLibrary<TResponse>(urlPath: string): Promise<TResponse> {
  const urlObj = new URL(urlPath, "https://openlibrary.org");
  const response = await fetchWithRetry(urlObj.toString());
  return (await response.json()) as TResponse;
}

/**
 * @example https://openlibrary.org/search.json?q=The+Hobbit&limit=10&fields=key,title,description,author_name,cover_i,editions,editions.title,editions.key,editions.isbn
 */
export async function searchOpenLibraryByQuery(query: string, limit: number = 10) {
  const searchParams = new URLSearchParams();
  searchParams.set("q", query.trim());
  searchParams.set("limit", limit.toString());
  searchParams.set("lang", navigator.language.split("-")[0]);
  // Request editions with ISBN data
  searchParams.set(
    "fields",
    "key,title,description,author_name,cover_i,editions,editions.title,editions.key,editions.isbn"
  );

  const data = await fetchFromOpenLibrary<OpenLibrarySearchResponse>(
    `/search.json?${searchParams.toString()}`
  );
  const output: BookDetails[] = [];

  for (const doc of data.docs) {
    const olid = doc.key.replace("/works/", "");
    const recommendedEdition = doc.editions?.docs.at(0);

    if (!recommendedEdition || !recommendedEdition.title) {
      continue;
    }

    const { title, isbn, key } = recommendedEdition;
    const isbn13 = isbn && Array.isArray(isbn) ? extractIsbn13FromArray(isbn) : null;
    const editionId = key.replace("/books/", "");

    const cover = doc.cover_i
      ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
      : undefined;

    output.push({
      title,
      description: doc.description,
      authors: doc.author_name || ["Unknown Author"],
      openlibraryWorkId: olid,
      isbn13: isbn13 || undefined,
      customSource: `e-${editionId}`,
      cover,
    });
  }

  return output;
}

/**
 * @example https://openlibrary.org/works/OL38737610W.json
 */
export async function getBookTitleByOlid(olid: string): Promise<string> {
  const data = await fetchFromOpenLibrary<OpenLibraryWorkResponse>(`/works/${olid}.json`);
  return data.title;
}

export async function getMatchingTitleOpenLibraryEditionByWorkId(
  source: BookSourceOpenLibraryWork
): Promise<{ edition: BookSourceOpenLibraryEdition; isbn13?: ISBN13 } | null> {
  const workId = getOpenLibraryWorkId(source);

  try {
    const [bookTitle, { entries: editions }] = await Promise.all([
      getBookTitleByOlid(workId),
      fetchFromOpenLibrary<OpenLibraryEditionResponse>(`/works/${workId}/editions.json`),
    ]);

    for (const edition of editions) {
      if (edition.title.toLowerCase() === bookTitle.toLowerCase()) {
        const isbn13 = extractIsbn13FromArray(edition.isbn_13 ?? []);

        return {
          edition: `e-${edition.key.replace("/books/", "")}`,
          ...(isbn13 ? { isbn13 } : {}),
        };
      }
    }

    return null;
  } catch (error) {
    throw new APIError({
      message: "Failed to get matching OpenLibrary edition",
      code: "OPENLIBRARY_EDITION_MATCH_ERROR",
      cause: error,
    });
  }
}

/**
 * Use OpenLibrary Search API to avoid subsequent requests for authors and description
 * @example https://openlibrary.org/search.json?q=edition_key:OL51709286M&limit=10&fields=key,title,description,author_name,cover_i,editions,editions.title,editions.key,editions.isbn
 */
export async function getEditionFromOpenLibrary(
  source: BookSourceOpenLibraryEdition
): Promise<BookDetails> {
  const editionId = getOpenLibraryEditionId(source);

  try {
    const books = await searchOpenLibraryByQuery(`edition_key:${editionId}`);

    if (!books.length) {
      throw new Error("Could not find book by edition key");
    }

    return books[0];
  } catch (error) {
    throw new APIError({
      message: "Failed to get edition from OpenLibrary",
      code: "OPENLIBRARY_EDITION_ERROR",
      cause: error,
    });
  }
}
