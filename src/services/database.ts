import { open, type Migration } from "../utils/sklad/open-database";
import type { Connection } from "../utils/sklad/connection";
import type { ISBN13 } from "../utils/isbn";
import type { CustomBookSource, LegacyBookSource } from "../source";

export const DEFAULT_LIST_ID = "98df38ba-3814-490a-8c20-1b597a843686";

export type UUID = `${string}-${string}-${string}-${string}-${string}`;

// Base record with common fields
type BaseRecordCommon = {
  id: UUID;
  authors: string[];
  title: string;
  createdAt: Date;
  updatedAt: Date;
  // Metadata for legacy URL lookups after migration
  openlibrary?: { workId: string };
  googlebooks?: { volumeId: string };
};

// Records with ISBN13 as primary identifier
export type BaseRecordWithISBN13 = BaseRecordCommon & {
  isbn13: ISBN13;
};

// Records with custom source as primary identifier (books without ISBN)
export type BaseRecordWithCustomSource = BaseRecordCommon & {
  customSource: CustomBookSource;
};

// Union type for migrated records
export type BaseRecord = BaseRecordWithISBN13 | BaseRecordWithCustomSource;

// Legacy base record type for unmigrated data
export type LegacyBaseRecord = BaseRecordCommon & {
  source: LegacyBookSource;
};

export const isRecordWithIsbn13 = (
  record: BaseRecord | LegacyBaseRecord
): record is BaseRecordWithISBN13 => {
  return "isbn13" in record;
};

export const isRecordWithCustomSource = (
  record: BaseRecord | LegacyBaseRecord
): record is BaseRecordWithCustomSource => {
  return "customSource" in record;
};

export const isLegacyRecordWithSource = (
  record: BaseRecord | LegacyBaseRecord
): record is LegacyBaseRecord => {
  return "source" in record;
};

export type BookRecord = (BaseRecord | LegacyBaseRecord) & {
  type: "book";
  lists?: string[]; // list IDs this book belongs to
  later?: number; // 1 for read later
  readLaterReason?: string; // reason why user wants to read this book (max 1000 chars)
  summary?: string;
  cover?: string; // URL
};

export type ReadLaterBookRecord = Omit<BookRecord, "later"> & {
  later: 1;
};

export type ReviewRecord = (BaseRecord | LegacyBaseRecord) & {
  type: "review";
  review: string;
  deviceId: string;
  isLatest: number; // 1 for latest, 0 for others
  rating?: number; // 1-10
  deleted: number; // 0 for active, 1 for deleted
  checksum?: string; // exists for imported records
  goodreads?: {
    privateNote?: string;
  }; // exists for records imported from GoodReads
};

export type ListRecord = {
  type: "list";
  id: UUID;
  name: string;
  createdAt: Date;
  updatedAt: Date;
};

export type MetadataRecord = {
  key: string;
  value: string;
};

// Define migration
const databaseMigrations: Migration[] = [
  ({ db }) => {
    // object stores
    const dataStore = db.createObjectStore("data", {
      keyPath: ["type", "id"],
    });

    const metadataStore = db.createObjectStore("metadata", {
      keyPath: "key",
    });

    // indexes
    dataStore.createIndex("bySource", ["source", "createdAt"]);
    dataStore.createIndex("byUniqueSourceLatestReview", ["type", "isLatest", "createdAt"]);

    // fill metadata store with deviceId
    const deviceId = crypto.randomUUID();
    metadataStore.add({ key: "deviceId", value: deviceId });
  },
  (transaction) => {
    const dataStore = transaction.objectStore("data");

    const cursorRequest = dataStore.openCursor();
    cursorRequest.onsuccess = function () {
      const cursor = this.result;
      if (cursor) {
        if (cursor.value.type === "book") {
          cursor.delete();
        } else {
          cursor.update({
            ...cursor.value,
            updatedAt: new Date(), // backfill updatedAt for existing records
            ...(cursor.value.type === "review" ? { deleted: 0 } : {}), // backfill deleted=0 for existing reviews
          });
        }

        cursor.continue();
      }
    };

    dataStore.createIndex("byReadStatus", ["type", "read", "updatedAt"]);
    dataStore.createIndex("byReadLater", ["type", "later", "updatedAt"]);

    // FYI: "byUniqueSourceLatestReview" index is no longer used but we keep it for reference
    dataStore.createIndex("reviewsList", ["type", "deleted", "isLatest", "createdAt"]);
  },
  // Migration 3: Add indexes for ISBN13 lookups
  (transaction) => {
    const dataStore = transaction.objectStore("data");

    // Primary lookups - compound index for efficient book + reviews query
    dataStore.createIndex("byIsbn13", ["isbn13", "type", "createdAt"]);
    dataStore.createIndex("byCustomSource", ["customSource", "type", "createdAt"]);
  },
  // Migration 4: Remove unused byUniqueSourceLatestReview index
  (transaction) => {
    const dataStore = transaction.objectStore("data");
    dataStore.deleteIndex("byUniqueSourceLatestReview");
  },
  // Migration 5: Add list support
  // - Creates byList multiEntry index for querying books by list membership
  // - Creates byListCreatedAt index for fetching all lists sorted by date
  // - Creates the default "My Books" list record
  // - Migrates all read=1 books to lists: [DEFAULT_LIST_ID] and removes read field
  // - Migrates read=0 books to just remove the read field
  (transaction) => {
    const dataStore = transaction.objectStore("data");

    // multiEntry: each element of lists[] becomes a separate index entry.
    // Query "books in list X": IDBKeyRange.only(listId) → direct book records, no join.
    // Compound multiEntry is forbidden by spec — sort results in JS.
    dataStore.createIndex("byList", "lists", { multiEntry: true });

    // Remove byReadStatus index created in Migration 2 — replaced by byList
    dataStore.deleteIndex("byReadStatus");

    // For getLists(): fetch all list records sorted by createdAt
    dataStore.createIndex("byListCreatedAt", ["type", "createdAt"]);

    // Create the default list
    const defaultList: ListRecord = {
      type: "list",
      id: DEFAULT_LIST_ID,
      name: "My Books",
      createdAt: new Date("2026-02-28T21:05:51.641Z"),
      updatedAt: new Date("2026-02-28T21:05:51.641Z"),
    };
    dataStore.add(defaultList);

    // Migrate existing books
    const cursorRequest = dataStore.openCursor();
    cursorRequest.onsuccess = function () {
      const cursor = this.result;
      if (cursor) {
        // Cast to allow reading the legacy `read` field that no longer exists on BookRecord
        const record = cursor.value as BookRecord & { read?: number };
        if (record.type === "book") {
          const { read, ...rest } = record;
          cursor.update(read === 1 ? { ...rest, lists: [DEFAULT_LIST_ID] } : rest);
        }
        cursor.continue();
      }
    };
  },
];

export const initializeDatabase = async (): Promise<{
  connection: Connection;
  deviceId: string;
}> => {
  const connection = await open("bookreviews", databaseMigrations);
  const metadataRecords = await connection.getOneStore<MetadataRecord>("metadata", {
    range: IDBKeyRange.only("deviceId"),
  });
  const deviceIdRecord = metadataRecords.at(0);

  if (!deviceIdRecord) {
    throw new Error("Device ID not found");
  }

  return { connection, deviceId: deviceIdRecord.value };
};
