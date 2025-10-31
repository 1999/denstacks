import { describe, it, expect, vi, beforeEach } from "vitest";
import { findBooksInLocalDatabase, type FinderStorageService } from "./finders";
import type { MaybeBookWithReviews } from "../../services/storage";
import type { BookDetailsWithIsbn, BookDetailsWithCustomSource } from "../../types/book";
import type { BookRecord, ReviewRecord } from "../../services/database";
import type { ISBN13 } from "../../utils/isbn";

// Helper to create branded ISBN13 values for tests
const testIsbn13 = (isbn: string): ISBN13 => isbn as ISBN13;

// Mock factory for the required StorageService subset
const createMockStorageService = (
  overrides: Partial<FinderStorageService> = {}
): FinderStorageService => ({
  getBookAndReviewsByIsbn13: vi.fn().mockResolvedValue({ book: null, reviews: [] }),
  getBookAndReviewsByCustomSource: vi.fn().mockResolvedValue({ book: null, reviews: [] }),
  getBookAndReviewsByOlid: vi.fn().mockResolvedValue({ book: null, reviews: [] }),
  ...overrides,
});

// Test fixtures
const createBookRecord = (overrides: Partial<BookRecord> = {}): BookRecord =>
  ({
    id: "test-book-id",
    type: "book",
    title: "Test Book",
    authors: ["Test Author"],
    createdAt: Date.now(),
    ...overrides,
  }) as BookRecord;

const createReviewRecord = (overrides: Partial<ReviewRecord> = {}): ReviewRecord =>
  ({
    id: "test-review-id",
    type: "review",
    title: "Test Book",
    authors: ["Test Author"],
    rating: 4,
    createdAt: Date.now(),
    ...overrides,
  }) as ReviewRecord;

const emptyResult: MaybeBookWithReviews = { book: null, reviews: [] };

const createBookWithReviews = (
  book: BookRecord,
  reviews: ReviewRecord[] = []
): MaybeBookWithReviews => ({
  book,
  reviews,
});

describe("findBooksInLocalDatabase", () => {
  let mockStorageService: FinderStorageService;

  beforeEach(() => {
    mockStorageService = createMockStorageService();
  });

  describe("with BookDetailsWithIsbn", () => {
    const bookWithIsbn: BookDetailsWithIsbn = {
      isbn13: testIsbn13("9781234567890"),
      title: "Test Book",
      authors: ["Test Author"],
    };

    it("should return local book when found by ISBN13", async () => {
      const expectedBook = createBookRecord({ isbn13: testIsbn13("9781234567890") });
      const expectedResult = createBookWithReviews(expectedBook);

      mockStorageService = createMockStorageService({
        getBookAndReviewsByIsbn13: vi.fn().mockResolvedValue(expectedResult),
      });

      const result = await findBooksInLocalDatabase(mockStorageService, bookWithIsbn);

      expect(mockStorageService.getBookAndReviewsByIsbn13).toHaveBeenCalledWith("9781234567890");
      expect(result).toEqual(expectedResult);
    });

    it("should return local book with reviews when found by ISBN13", async () => {
      const expectedBook = createBookRecord({ isbn13: testIsbn13("9781234567890") });
      const reviews = [createReviewRecord({ isbn13: testIsbn13("9781234567890") })];
      const expectedResult = createBookWithReviews(expectedBook, reviews);

      mockStorageService = createMockStorageService({
        getBookAndReviewsByIsbn13: vi.fn().mockResolvedValue(expectedResult),
      });

      const result = await findBooksInLocalDatabase(mockStorageService, bookWithIsbn);

      expect(result).toEqual(expectedResult);
      expect(result.reviews).toHaveLength(1);
    });

    it("should fallback to OpenLibrary work ID when ISBN13 lookup returns empty", async () => {
      const bookWithIsbnAndOlid: BookDetailsWithIsbn = {
        ...bookWithIsbn,
        openlibraryWorkId: "OL12345W",
      };
      const expectedBook = createBookRecord({ source: "o-OL12345W" });
      const expectedResult = createBookWithReviews(expectedBook);

      mockStorageService = createMockStorageService({
        getBookAndReviewsByIsbn13: vi.fn().mockResolvedValue(emptyResult),
        getBookAndReviewsByOlid: vi.fn().mockResolvedValue(expectedResult),
      });

      const result = await findBooksInLocalDatabase(mockStorageService, bookWithIsbnAndOlid);

      expect(mockStorageService.getBookAndReviewsByOlid).toHaveBeenCalledWith("OL12345W");
      expect(result).toEqual(expectedResult);
    });

    it("should return empty ISBN13 result when both ISBN13 and OpenLibrary lookups are empty", async () => {
      const bookWithIsbnAndOlid: BookDetailsWithIsbn = {
        ...bookWithIsbn,
        openlibraryWorkId: "OL12345W",
      };

      mockStorageService = createMockStorageService({
        getBookAndReviewsByIsbn13: vi.fn().mockResolvedValue(emptyResult),
        getBookAndReviewsByOlid: vi.fn().mockResolvedValue(emptyResult),
      });

      const result = await findBooksInLocalDatabase(mockStorageService, bookWithIsbnAndOlid);

      expect(result).toEqual(emptyResult);
    });

    it("should return empty result when no OpenLibrary work ID and ISBN13 not found", async () => {
      mockStorageService = createMockStorageService({
        getBookAndReviewsByIsbn13: vi.fn().mockResolvedValue(emptyResult),
      });

      const result = await findBooksInLocalDatabase(mockStorageService, bookWithIsbn);

      expect(result).toEqual(emptyResult);
      expect(mockStorageService.getBookAndReviewsByOlid).not.toHaveBeenCalled();
    });

    it("should prioritize ISBN13 match over OpenLibrary work ID match", async () => {
      const bookWithIsbnAndOlid: BookDetailsWithIsbn = {
        ...bookWithIsbn,
        openlibraryWorkId: "OL12345W",
      };
      const isbnBook = createBookRecord({ isbn13: testIsbn13("9781234567890") });
      const olidBook = createBookRecord({ source: "o-OL12345W" });

      mockStorageService = createMockStorageService({
        getBookAndReviewsByIsbn13: vi.fn().mockResolvedValue(createBookWithReviews(isbnBook)),
        getBookAndReviewsByOlid: vi.fn().mockResolvedValue(createBookWithReviews(olidBook)),
      });

      const result = await findBooksInLocalDatabase(mockStorageService, bookWithIsbnAndOlid);

      expect(result.book).toEqual(isbnBook);
    });
  });

  describe("with BookDetailsWithCustomSource", () => {
    const bookWithCustomSource: BookDetailsWithCustomSource = {
      customSource: "e-OL98765W",
      title: "Custom Source Book",
      authors: ["Another Author"],
    };

    it("should return local book when found by custom source", async () => {
      const expectedBook = createBookRecord({ customSource: "e-OL98765W" });
      const expectedResult = createBookWithReviews(expectedBook);

      mockStorageService = createMockStorageService({
        getBookAndReviewsByCustomSource: vi.fn().mockResolvedValue(expectedResult),
      });

      const result = await findBooksInLocalDatabase(mockStorageService, bookWithCustomSource);

      expect(mockStorageService.getBookAndReviewsByCustomSource).toHaveBeenCalledWith("e-OL98765W");
      expect(result).toEqual(expectedResult);
    });

    it("should fallback to OpenLibrary work ID when custom source lookup returns empty", async () => {
      const bookWithCustomSourceAndOlid: BookDetailsWithCustomSource & {
        openlibraryWorkId: string;
      } = {
        ...bookWithCustomSource,
        openlibraryWorkId: "OL11111W",
      };
      const expectedBook = createBookRecord({ source: "o-OL11111W" });
      const expectedResult = createBookWithReviews(expectedBook);

      mockStorageService = createMockStorageService({
        getBookAndReviewsByCustomSource: vi.fn().mockResolvedValue(emptyResult),
        getBookAndReviewsByOlid: vi.fn().mockResolvedValue(expectedResult),
      });

      const result = await findBooksInLocalDatabase(
        mockStorageService,
        bookWithCustomSourceAndOlid
      );

      expect(mockStorageService.getBookAndReviewsByOlid).toHaveBeenCalledWith("OL11111W");
      expect(result).toEqual(expectedResult);
    });

    it("should return empty customSource result when both lookups are empty", async () => {
      const bookWithCustomSourceAndOlid: BookDetailsWithCustomSource & {
        openlibraryWorkId: string;
      } = {
        ...bookWithCustomSource,
        openlibraryWorkId: "OL11111W",
      };

      mockStorageService = createMockStorageService({
        getBookAndReviewsByCustomSource: vi.fn().mockResolvedValue(emptyResult),
        getBookAndReviewsByOlid: vi.fn().mockResolvedValue(emptyResult),
      });

      const result = await findBooksInLocalDatabase(
        mockStorageService,
        bookWithCustomSourceAndOlid
      );

      expect(result).toEqual(emptyResult);
    });

    it("should prioritize custom source match over OpenLibrary work ID match", async () => {
      const bookWithCustomSourceAndOlid: BookDetailsWithCustomSource & {
        openlibraryWorkId: string;
      } = {
        ...bookWithCustomSource,
        openlibraryWorkId: "OL11111W",
      };
      const customSourceBook = createBookRecord({ customSource: "e-OL98765W" });
      const olidBook = createBookRecord({ source: "o-OL11111W" });

      mockStorageService = createMockStorageService({
        getBookAndReviewsByCustomSource: vi
          .fn()
          .mockResolvedValue(createBookWithReviews(customSourceBook)),
        getBookAndReviewsByOlid: vi.fn().mockResolvedValue(createBookWithReviews(olidBook)),
      });

      const result = await findBooksInLocalDatabase(
        mockStorageService,
        bookWithCustomSourceAndOlid
      );

      expect(result.book).toEqual(customSourceBook);
    });
  });

  describe("with reviews only (no book record)", () => {
    it("should return result with reviews when book is null but reviews exist", async () => {
      const bookWithIsbn: BookDetailsWithIsbn = {
        isbn13: testIsbn13("9781234567890"),
        title: "Test Book",
        authors: ["Test Author"],
      };
      const reviews = [createReviewRecord({ isbn13: testIsbn13("9781234567890") })];
      const resultWithReviewsOnly: MaybeBookWithReviews = { book: null, reviews };

      mockStorageService = createMockStorageService({
        getBookAndReviewsByIsbn13: vi.fn().mockResolvedValue(resultWithReviewsOnly),
      });

      const result = await findBooksInLocalDatabase(mockStorageService, bookWithIsbn);

      expect(result.book).toBeNull();
      expect(result.reviews).toHaveLength(1);
    });
  });

  describe("error handling", () => {
    it("should throw error for unexpected book type", async () => {
      // A book that has neither isbn13 nor customSource
      const invalidBook = {
        title: "Invalid Book",
        authors: ["Author"],
      } as unknown as BookDetailsWithIsbn;

      await expect(findBooksInLocalDatabase(mockStorageService, invalidBook)).rejects.toThrow(
        "Unexpected book type"
      );
    });
  });
});
