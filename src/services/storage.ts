import type { LegacyBookSource } from "../source";
import { convertDatabaseRecordToSerialisedView } from "../utils/format";
import type { Connection } from "../utils/sklad/connection";
import type { DatabaseSnapshot } from "../utils/sync";
import { DEFAULT_LIST_ID } from "./database";
import type { BookRecord, ReviewRecord, MetadataRecord, ListRecord } from "./database";

export type MaybeBookWithReviews = {
  book: BookRecord | null;
  reviews: ReviewRecord[];
};

const isBookRecord = (record: BookRecord | ReviewRecord): record is BookRecord =>
  record.type === "book";
const isReviewRecord = (record: BookRecord | ReviewRecord): record is ReviewRecord =>
  record.type === "review";

export class StorageService {
  private db: Connection;
  private deviceId: string;

  constructor(db: Connection, deviceId: string) {
    this.db = db;
    this.deviceId = deviceId;
  }

  async addReview(book: BookRecord, review: string, rating?: number): Promise<void> {
    // Build review record with the same identifier as the book
    const baseReview = {
      type: "review" as const,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      authors: book.authors,
      title: book.title,
      review,
      deviceId: this.deviceId,
      updatedAt: new Date(),
      isLatest: 1,
      deleted: 0,
      ...(rating && { rating }),
    };

    // Copy identifier fields from book
    const record: ReviewRecord = {
      ...baseReview,
      ...("isbn13" in book && book.isbn13 ? { isbn13: book.isbn13 } : {}),
      ...("customSource" in book && book.customSource ? { customSource: book.customSource } : {}),
      ...("source" in book && book.source ? { source: book.source } : {}),
      ...("openlibrary" in book && book.openlibrary ? { openlibrary: book.openlibrary } : {}),
      ...("googlebooks" in book && book.googlebooks ? { googlebooks: book.googlebooks } : {}),
    } as ReviewRecord; // TODO ensure at least one identifier is present, delete type casting after that

    // Mark previous reviews as not latest
    const existing = await this.getBookAndReviewsForRecord(book);
    if (existing?.reviews.length) {
      const updates = existing.reviews
        .filter((r) => r.isLatest === 1)
        .map((r): ReviewRecord => ({ ...r, isLatest: 0 }));

      if (updates.length) {
        await this.db.upsertIntoOneStore(
          "data",
          updates.map((r) => ({ value: r }))
        );
      }
    }

    await this.db.insertIntoOneStore("data", [{ value: record }]);
    await this.addBookToList(book, DEFAULT_LIST_ID);
  }

  async toggleBookReadLater(book: BookRecord, later: 0 | 1, reason?: string): Promise<void> {
    // When removing from Read Later, clear the reason
    // When adding, include reason if provided
    if (later === 1) {
      await this.db.upsertIntoOneStore("data", [
        {
          value: {
            ...book,
            later: 1,
            ...(reason ? { readLaterReason: reason } : {}),
            updatedAt: new Date(),
          },
        },
      ]);
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars -- we're excluding this field
      const { readLaterReason, ...bookRecordWithoutReason } = book;
      await this.db.upsertIntoOneStore("data", [
        {
          value: {
            ...bookRecordWithoutReason,
            later: 0,
            updatedAt: new Date(),
          },
        },
      ]);
    }
  }

  // ============ List Management ============

  async getLists(): Promise<ListRecord[]> {
    return this.db.getOneStore<ListRecord>("data", {
      indexName: "byListCreatedAt",
      range: IDBKeyRange.bound(["list", new Date("1970-01-01")], ["list", new Date("2099-12-31")]),
    });
  }

  async getList(listId: string): Promise<ListRecord | null> {
    const results = await this.db.getOneStore<ListRecord>("data", {
      range: IDBKeyRange.only(["list", listId]),
    });
    return results[0] ?? null;
  }

  async createList(name: string): Promise<ListRecord> {
    const newList: ListRecord = {
      type: "list",
      id: crypto.randomUUID() as ListRecord["id"],
      name,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await this.db.insertIntoOneStore("data", [{ value: newList }]);
    return newList;
  }

  /**
   * Deletes a list. Throws if the list is non-empty or is the default list.
   */
  async deleteList(listId: string): Promise<void> {
    if (listId === DEFAULT_LIST_ID) {
      throw new Error("Cannot delete the default list");
    }
    const list = await this.getList(listId);
    if (!list) throw new Error(`List ${listId} not found`);

    const { total } = await this.getBooksByList(listId);
    if (total > 0) throw new Error("Cannot delete a non-empty list");

    await this.db.deleteFromStore("data", IDBKeyRange.only(["list", listId]));
  }

  // ============ Book-List Operations ============

  /**
   * Returns books in a list sorted by updatedAt descending.
   * Uses the multiEntry byList index — no join, no N+1.
   */
  async getBooksByList(
    listId: string,
    limit?: number,
    offset: number = 0
  ): Promise<{ records: BookRecord[]; total: number }> {
    const allBooks = await this.db.getOneStore<BookRecord>("data", {
      indexName: "byList",
      range: IDBKeyRange.only(listId),
    });

    allBooks.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());

    const total = allBooks.length;
    const records = allBooks.slice(offset, limit ? offset + limit : undefined);
    return { records, total };
  }

  async addBookToList(book: BookRecord, listId: string): Promise<void> {
    const current = book.lists ?? [];
    if (current.includes(listId)) return;
    await this.db.upsertIntoOneStore("data", [
      { value: { ...book, lists: [...current, listId], updatedAt: new Date() } },
    ]);
  }

  async removeBookFromList(book: BookRecord, listId: string): Promise<void> {
    const current = book.lists ?? [];
    if (!current.includes(listId)) return;
    await this.db.upsertIntoOneStore("data", [
      {
        value: {
          ...book,
          lists: current.filter((id) => id !== listId),
          updatedAt: new Date(),
        },
      },
    ]);
  }

  async setBookLists(book: BookRecord, listIds: string[]): Promise<void> {
    await this.db.upsertIntoOneStore("data", [
      { value: { ...book, lists: listIds, updatedAt: new Date() } },
    ]);
  }

  async getReadLaterBooks(
    limit?: number,
    offset: number = 0
  ): Promise<{ records: BookRecord[]; total: number }> {
    const [records, total] = await Promise.all([
      this.db.getOneStore<BookRecord>("data", {
        indexName: "byReadLater",
        range: IDBKeyRange.bound(
          ["book", 1, new Date("1970-01-01")],
          ["book", 1, new Date("2035-12-31")]
        ),
        direction: "prev",
        offset,
        limit,
      }),
      this.db.countOneStore("data", {
        indexName: "byReadLater",
        range: IDBKeyRange.bound(
          ["book", 1, new Date("1970-01-01")],
          ["book", 1, new Date("2035-12-31")]
        ),
      }),
    ]);

    return { records, total };
  }

  async getAllReviews(
    limit?: number,
    offset: number = 0
  ): Promise<{ records: ReviewRecord[]; total: number }> {
    const [records, total] = await Promise.all([
      this.db.getOneStore<ReviewRecord>("data", {
        indexName: "reviewsList",
        range: IDBKeyRange.bound(
          ["review", 0, 1, new Date("1970-01-01")],
          ["review", 0, 1, new Date("2035-12-31")]
        ),
        direction: "prev",
        offset,
        limit,
      }),
      this.getTotalReviewsCount(),
    ]);

    return { records, total };
  }

  async deleteReview(review: ReviewRecord): Promise<void> {
    const updates: ReviewRecord[] = [];

    // Mark as deleted
    updates.push({
      ...review,
      deleted: 1,
      isLatest: 0,
    });

    // Find new latest review if necessary
    const { reviews } = await this.getBookAndReviewsForRecord(review);
    // Filter out the deleted ones (including the one we just marked locally as deleted, but technically from DB it is not yet)
    // and the one we are deleting right now (by ID)
    const candidates = reviews.filter((r) => r.id !== review.id && r.deleted !== 1);

    // Sort by createdAt desc
    candidates.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    const newLatest = candidates.at(0);
    if (newLatest) {
      updates.push({
        ...newLatest,
        isLatest: 1,
      });
    }

    // Ensure others are 0
    for (let i = 1; i < candidates.length; i++) {
      if (candidates[i].isLatest === 1) {
        candidates[i].isLatest = 0;
        updates.push(candidates[i]);
      }
    }

    await this.db.upsertIntoOneStore(
      "data",
      updates.map((r) => ({ value: r }))
    );
  }

  async getTotalReviewsCount(): Promise<number> {
    return await this.db.countOneStore("data", {
      indexName: "reviewsList",
      range: IDBKeyRange.bound(
        ["review", 0, 1, new Date("1970-01-01")],
        ["review", 0, 1, new Date("2035-12-31")]
      ),
    });
  }

  // ============ New ISBN13 lookup methods ============

  /**
   * Get book and reviews by ISBN13 using the new index
   */
  async getBookAndReviewsByIsbn13(isbn13: string): Promise<MaybeBookWithReviews> {
    const allRecords = await this.db.getOneStore<BookRecord | ReviewRecord>("data", {
      indexName: "byIsbn13",
      range: IDBKeyRange.bound(
        [isbn13, "book", new Date("1970-01-01")],
        [isbn13, "review", new Date("2035-12-31")]
      ),
    });

    if (!allRecords.length) {
      return { book: null, reviews: [] };
    }

    const book = allRecords.find(isBookRecord) || null;
    const reviews = allRecords.filter(
      (record): record is ReviewRecord => isReviewRecord(record) && record.deleted === 0
    );

    return { book, reviews };
  }

  /**
   * Get book and reviews by customSource using the new index
   */
  async getBookAndReviewsByCustomSource(source: string): Promise<MaybeBookWithReviews> {
    const allRecords = await this.db.getOneStore<BookRecord | ReviewRecord>("data", {
      indexName: "byCustomSource",
      range: IDBKeyRange.bound(
        [source, "book", new Date("1970-01-01")],
        [source, "review", new Date("2035-12-31")]
      ),
    });

    if (!allRecords.length) {
      return { book: null, reviews: [] };
    }

    const book = allRecords.find(isBookRecord) || null;
    const reviews = allRecords.filter(
      (record): record is ReviewRecord => isReviewRecord(record) && record.deleted === 0
    );

    return { book, reviews };
  }

  // ============ Legacy lookup methods ============

  async getBookAndReviewsByOlid(olid: string): Promise<MaybeBookWithReviews> {
    return await this.getBookAndReviewsBySource(`o-${olid}`);
  }

  async getTotalRecordsCount(): Promise<number> {
    return await this.db.countOneStore("data");
  }

  async getLastExportedDate(): Promise<Date | null> {
    const records = await this.db.getOneStore<MetadataRecord>("metadata", {
      range: IDBKeyRange.only("lastExportedDate"),
    });

    const lastExportedDateRecord = records.at(0);
    if (!lastExportedDateRecord) {
      return null;
    }

    return new Date(lastExportedDateRecord.value);
  }

  async updateMetadataRecord(key: string, value: string): Promise<void> {
    await this.db.upsertIntoOneStore("metadata", [{ value: { key, value } }]);
  }

  async getMetadataRecord(key: string): Promise<string | null> {
    const records = await this.db.getOneStore<MetadataRecord>("metadata", {
      range: IDBKeyRange.only(key),
    });

    const record = records.at(0);
    return record ? record.value : null;
  }

  async cleanupDataRecords() {
    await this.db.clearStore("data");
    await this.db.upsertIntoOneStore("metadata", [
      { value: { key: "lastCleanupDataRecordsDate", value: new Date().toISOString() } },
    ]);
  }

  getDbVersion(): number {
    return this.db.getDatabaseVersion();
  }

  async exportAllData(): Promise<DatabaseSnapshot> {
    const { data, metadata } = await this.db.getMultipleStores<{
      data: BookRecord | ReviewRecord;
      metadata: MetadataRecord;
    }>({
      data: {},
      metadata: {},
    });

    const filteredData = data.filter(
      (record) => record.type !== "book" || (record.lists && record.lists.length > 0)
    );

    return {
      data: filteredData.map(convertDatabaseRecordToSerialisedView),
      metadata,
      exportedAt: new Date().toISOString(),
      dbVersion: this.db.getDatabaseVersion(),
      release: import.meta.env.VITE_RELEASE_VERSION,
    };
  }

  /**
   * Get book and reviews for any record type (migrated or legacy)
   */
  private async getBookAndReviewsForRecord(
    record: BookRecord | ReviewRecord
  ): Promise<MaybeBookWithReviews> {
    // Use inline property checks for proper type narrowing
    if ("isbn13" in record && record.isbn13) {
      return this.getBookAndReviewsByIsbn13(record.isbn13);
    } else if ("customSource" in record && record.customSource) {
      return this.getBookAndReviewsByCustomSource(record.customSource);
    } else if ("source" in record && record.source) {
      return this.getBookAndReviewsBySource(record.source);
    }
    return { book: null, reviews: [] };
  }

  private async getBookAndReviewsBySource(source: LegacyBookSource): Promise<MaybeBookWithReviews> {
    const allRecords = await this.db.getOneStore<BookRecord | ReviewRecord>("data", {
      indexName: "bySource",
      range: IDBKeyRange.bound([source, new Date("1970-01-01")], [source, new Date("2035-12-31")]),
    });

    if (!allRecords.length) {
      return { book: null, reviews: [] };
    }

    const book = allRecords.find(isBookRecord) || null;
    const reviews = allRecords.filter(
      (record): record is ReviewRecord => isReviewRecord(record) && record.deleted === 0
    );

    return { book, reviews };
  }

  async isLibraryEmpty(): Promise<boolean> {
    const [books, later, reviews] = await Promise.all([
      this.db.countOneStore("data", {
        indexName: "byListCreatedAt",
        range: IDBKeyRange.bound(
          ["book", new Date("1970-01-01")],
          ["book", new Date("2035-12-31")]
        ),
      }),
      this.db.countOneStore("data", {
        indexName: "byReadLater",
        range: IDBKeyRange.bound(
          ["book", 1, new Date("1970-01-01")],
          ["book", 1, new Date("2035-12-31")]
        ),
      }),
      this.getTotalReviewsCount(),
    ]);

    return books === 0 && later === 0 && reviews === 0;
  }

  async importPreparedData(records: (BookRecord | ReviewRecord)[]): Promise<void> {
    await this.db.upsertIntoOneStore(
      "data",
      records.map((r) => ({ value: r }))
    );
  }
}
