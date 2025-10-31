import type { BookRecord, ReviewRecord } from "../../services/database";
import type { DataRowIdentifier } from "../../utils/import";

export type DataRowReview = {
  review: string;
  dateAdded?: Date;
  rating?: number;
  privateNote?: string;
};

// Data row represents a book and its reviews.
export type DataRow = {
  identifier: DataRowIdentifier;
  isRead: boolean;
  readLater: boolean;
  readLaterReason?: string;
  reviews?: DataRowReview[];
  dateAdded?: Date;
};

export type ImportingStatusProcessedRow = {
  updateBook: boolean;
  addBook: boolean;
  skipBook: boolean;
  addReviews: number;
  skipReviews: number;
  error?: Error;
  updateRecords: (BookRecord | ReviewRecord)[];
};

export type ImportingStatus = {
  totalRows: number;
  processedRows: {
    row: DataRow;
    result: ImportingStatusProcessedRow | Error;
  }[];
};

export type BuildReviewRecordParams = {
  reviewItem: DataRowReview;
  bookRecord: BookRecord;
  reviewChecksum: string;
  deviceId: string;
};

export type ExternalBooksService<TRow> = {
  getInput(): Promise<string>;
  validate(data: unknown): data is TRow[];
  parse(importedData: string): Promise<{ data: TRow[]; errors: Pick<Error, "message">[] }>;
  normaliseRow(row: TRow): DataRow;
  buildReviewRecord(params: BuildReviewRecordParams): ReviewRecord;
  onFinish: () => void;
};
