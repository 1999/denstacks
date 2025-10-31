type BookSourceIdentifier<TPrefix extends string> = `${TPrefix}-${string}`;
const bookSourceIdentifierTypeGuard =
  <TPrefix extends string>(prefix: TPrefix) =>
  (source: string): source is BookSourceIdentifier<TPrefix> => {
    return source.startsWith(`${prefix}-`);
  };
const bookSourceBuilder =
  <TPrefix extends string>(prefix: TPrefix) =>
  (id: string): BookSourceIdentifier<TPrefix> => {
    return `${prefix}-${id}`;
  };
const getBookSourceId =
  <TPrefix extends string>(prefix: TPrefix) =>
  (source: BookSourceIdentifier<TPrefix>): string => {
    return source.slice(prefix.length + 1);
  };

export type BookSourceOpenLibraryWork = BookSourceIdentifier<"o">;
export const isBookSourceOpenLibraryWork = bookSourceIdentifierTypeGuard("o");
export const buildBookSourceOpenLibraryWorkIdentifier = bookSourceBuilder("o");
export const getOpenLibraryWorkId = getBookSourceId("o");

export type BookSourceOpenLibraryEdition = BookSourceIdentifier<"e">;
export const isBookSourceOpenLibraryEdition = bookSourceIdentifierTypeGuard("e");
export const buildBookSourceOpenLibraryEditionIdentifier = bookSourceBuilder("e");
export const getOpenLibraryEditionId = getBookSourceId("e");

export type BookSourceGoogleBooks = BookSourceIdentifier<"v">;
export const isBookSourceGoogleBooks = bookSourceIdentifierTypeGuard("v");
export const buildBookSourceGoogleBooksIdentifier = bookSourceBuilder("v");
export const getGoogleBooksVolumeId = getBookSourceId("v");

/**
 * OpenLibrary works used prior to migration. Now we use OpenLibrary editions.
 * This type was used for "source" field for database records.
 * We also had URLs that looked like "/o/WORK_ID" and "/v/VOLUME_ID".
 */
export type LegacyBookSource = BookSourceOpenLibraryWork | BookSourceGoogleBooks;

/**
 * Custom book source used after migration when ISBN13 is not available.
 * We store OpenLibrary edition ID or Google Books volume ID in it.
 * This type is used for "customSource" field for database records.
 * The URLs look like "/alt/e-EDITION_ID" and "/alt/v-VOLUME_ID".
 */
export type CustomBookSource = BookSourceOpenLibraryEdition | BookSourceGoogleBooks;
export const isCustomBookSource = (source: string): source is CustomBookSource => {
  return isBookSourceOpenLibraryEdition(source) || isBookSourceGoogleBooks(source);
};
