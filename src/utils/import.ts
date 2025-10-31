import type { CustomBookSource, LegacyBookSource } from "../source";
import type { ISBN13 } from "./isbn";

export type TitleAuthorIdentifier = {
  title: string;
  author: string;
};

export type DataRowIdentifier =
  | ISBN13
  | CustomBookSource
  | LegacyBookSource
  | TitleAuthorIdentifier;
