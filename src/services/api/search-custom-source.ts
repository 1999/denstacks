import {
  isBookSourceOpenLibraryEdition,
  type BookSourceGoogleBooks,
  type CustomBookSource,
} from "../../source";
import type { BookDetails } from "../../types/book";
import { getBookByVid } from "./googlebooks";
import { getEditionFromOpenLibrary } from "./openlibrary";

export async function getBookByCustomSource(customSource: CustomBookSource): Promise<BookDetails> {
  return isBookSourceOpenLibraryEdition(customSource)
    ? await getEditionFromOpenLibrary(customSource)
    : await getBookByVid(customSource as BookSourceGoogleBooks);
}
