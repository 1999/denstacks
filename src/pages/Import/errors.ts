import type { DataRow } from "./types";

export class FlagImportError extends Error {
  public flagTitle: string;
  public flagDescription: string;

  constructor(flagTitle: string, flagDescription: string) {
    super();
    this.flagTitle = flagTitle;
    this.flagDescription = flagDescription;
  }
}

export class NoMatchError extends Error {}
export class AmbiguousResultError extends Error {}

export class ProcessImportRowError extends Error {
  public row: DataRow;

  constructor(row: DataRow, cause: Error) {
    super("Failed to import row from CSV", { cause });
    this.row = row;
  }
}
