import type { NavigateFunction } from "react-router-dom";
import { StorageService } from "../../services/storage";
import { type BookRecord, type ReviewRecord } from "../../services/database";
import { captureException } from "../../utils/sentry";
import { isBookDetailsWithIsbn, type BookDetails } from "../../types/book";
import { isCustomBookSource } from "../../source";
import { getBookByIsbn } from "../../services/api/search-isbn";
import { getBookByCustomSource } from "../../services/api/search-custom-source";

export interface LoadBookDataParams {
  isbn?: string;
  customSource?: string;
  navigate: NavigateFunction;
}

export interface LoadBookDataCallbacks {
  setLoading: (value: boolean) => void;
  setError: (value: string | null) => void;
  setShowNotFound: (value: boolean) => void;
  setBookRecord: (value: BookRecord | null) => void;
  setReviews: (value: ReviewRecord[]) => void;
}

const buildEphemeralBookRecord = (bookDetails: BookDetails): BookRecord => {
  return {
    type: "book",
    id: crypto.randomUUID(),
    ...(isBookDetailsWithIsbn(bookDetails)
      ? { isbn13: bookDetails.isbn13 }
      : { customSource: bookDetails.customSource }),
    title: bookDetails.title,
    summary: bookDetails.description,
    cover: bookDetails.cover,
    authors: bookDetails.authors,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
};

export const loadBookData =
  (
    storage: StorageService,
    { isbn, customSource, navigate }: LoadBookDataParams,
    { setLoading, setError, setShowNotFound, setBookRecord, setReviews }: LoadBookDataCallbacks
  ) =>
  async () => {
    setLoading(true);
    setError(null);

    try {
      if (isbn) {
        const data = await storage.getBookAndReviewsByIsbn13(isbn);
        setReviews(data.reviews);

        if (data.book) {
          setBookRecord(data.book);
        } else {
          const bookDetails = await getBookByIsbn(isbn);
          const bookRecord = buildEphemeralBookRecord(bookDetails);

          setBookRecord(bookRecord);
        }
      } else if (customSource && isCustomBookSource(customSource)) {
        const data = await storage.getBookAndReviewsByCustomSource(customSource);
        setReviews(data.reviews);

        if (data.book) {
          setBookRecord(data.book);
        } else {
          const bookDetails = await getBookByCustomSource(customSource);

          // force redirect to ISBN13 book details page if found
          if (isBookDetailsWithIsbn(bookDetails)) {
            navigate(`/isbn13/${bookDetails.isbn13}`, { replace: true });
            return;
          }

          const bookRecord = buildEphemeralBookRecord(bookDetails);
          setBookRecord(bookRecord);
        }
      } else {
        setShowNotFound(true);
        return;
      }
    } catch (err: unknown) {
      captureException(err);
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };
