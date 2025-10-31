import typia from "typia";
import type { GoodReadsDataRow } from "../../pages/Import/goodreads";
import type { StorygraphDataRow } from "../../pages/Import/storygraph";
import type { DatabaseSnapshot } from "../sync";

export const isValidDatabaseSnapshot = (data: unknown): data is DatabaseSnapshot => {
  return typia.is<DatabaseSnapshot>(data);
};

export const isValidGoodReadsDataRows = (data: unknown): data is GoodReadsDataRow[] => {
  return typia.is<GoodReadsDataRow[]>(data);
};

export const isValidStorygraphDataRows = (data: unknown): data is StorygraphDataRow[] => {
  return typia.is<StorygraphDataRow[]>(data);
};
