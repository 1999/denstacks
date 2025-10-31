import type { BookRecord, ReviewRecord } from "../services/database";
import type { SerialisedRecord } from "./format";
import type { MetadataRecord } from "../services/database";

export type DatabaseSnapshot = {
  data: SerialisedRecord<BookRecord | ReviewRecord>[];
  metadata: MetadataRecord[];
  exportedAt: string;
  dbVersion: number;
  release: string;
};
