import {
  type BookDetails,
  type BookDetailsWithIsbn,
  type BookDetailsWithCustomSource,
} from "../../types/book";
import { extractIsbn13FromArray } from "../../utils/isbn";
import { getGoogleBooksVolumeId, type BookSourceGoogleBooks } from "../../source";
import { APIError, fetchWithRetry } from "./base";

type GoogleBooksSearchResponseItem = {
  id: string;
  volumeInfo: {
    title: string;
    authors?: string[];
    description?: string;
    imageLinks?: {
      thumbnail?: string;
      small?: string;
      medium?: string;
      large?: string;
    };
    industryIdentifiers?: Array<{
      type: string;
      identifier: string;
    }>;
  };
};

interface GoogleBooksSearchResponse {
  items?: GoogleBooksSearchResponseItem[];
  totalItems: number;
}

async function fetchFromGoogleBooks<TResponse>(urlPath: string): Promise<TResponse> {
  const apiKey = "AIzaSyB-wLRRd_Z4MzpFSM0TtJBhYjkxZo3GyQg";
  const urlObj = new URL(urlPath, "https://www.googleapis.com");
  urlObj.searchParams.set("key", apiKey);
  const response = await fetchWithRetry(urlObj.toString());

  return (await response.json()) as TResponse;
}

/**
 * Convert Google Books item to BookDetails with ISBN13 or customSource
 */
export function getGoogleBookFromItemResponse(item: GoogleBooksSearchResponseItem): BookDetails {
  // Extract ISBN13 from industryIdentifiers
  let isbn13: string | null = null;
  const identifiers = item.volumeInfo.industryIdentifiers;

  if (identifiers) {
    // First look for ISBN_13
    const isbn13Entry = identifiers.find((id) => id.type === "ISBN_13");
    if (isbn13Entry) {
      isbn13 = isbn13Entry.identifier;
    } else {
      // Fall back to ISBN_10 and convert
      const isbn10Entry = identifiers.find((id) => id.type === "ISBN_10");
      if (isbn10Entry) {
        isbn13 = extractIsbn13FromArray([isbn10Entry.identifier]);
      }
    }
  }

  const baseDetails = {
    title: item.volumeInfo.title,
    // deduplicate authors as Google Books API is notoriously bad with the data mapping
    authors: [...new Set(item.volumeInfo.authors || ["Unknown Author"])],
    cover: item.volumeInfo.imageLinks?.thumbnail?.replace(/^http:\/\//i, "https://"),
    description: item.volumeInfo.description,
  };

  if (isbn13) {
    return {
      ...baseDetails,
      isbn13,
    } as BookDetailsWithIsbn;
  } else {
    return {
      ...baseDetails,
      customSource: `v-${item.id}`,
    } as BookDetailsWithCustomSource;
  }
}

/**
 * Search Google Books and extract ISBN13 from industryIdentifiers
 */
export async function searchGoogleBooks(query: string): Promise<BookDetails[]> {
  const apiKey = "AIzaSyB-wLRRd_Z4MzpFSM0TtJBhYjkxZo3GyQg";

  const searchUrlObj = new URL("https://www.googleapis.com/books/v1/volumes");
  searchUrlObj.searchParams.set("q", query.trim());
  searchUrlObj.searchParams.set("maxResults", "10");
  searchUrlObj.searchParams.set("key", apiKey);

  const response = await fetchWithRetry(searchUrlObj.toString());
  const data: GoogleBooksSearchResponse = await response.json();

  if (!data.items) {
    return [];
  }

  return data.items.map((item) => getGoogleBookFromItemResponse(item));
}

export async function getBookByVid(source: BookSourceGoogleBooks): Promise<BookDetails> {
  const volumeId = getGoogleBooksVolumeId(source);

  try {
    const data = await fetchFromGoogleBooks<GoogleBooksSearchResponseItem>(
      `/books/v1/volumes/${volumeId}`
    );
    const volumeInfo = data.volumeInfo;

    return getGoogleBookFromItemResponse({
      id: volumeId,
      volumeInfo,
    });
  } catch (error) {
    throw new APIError({
      message: "Failed to get book from Google Books",
      code: "GOOGLE_BOOKS_VID_ERROR",
      cause: error,
    });
  }
}

export async function getBookByIsbnFromGoogleBooks(isbn: string): Promise<BookDetails[]> {
  const data = await fetchFromGoogleBooks<GoogleBooksSearchResponse>(
    `/books/v1/volumes?q=isbn:${isbn}`
  );
  return data.items?.map((item) => getGoogleBookFromItemResponse(item)) ?? [];
}
