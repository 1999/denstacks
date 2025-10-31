# ISBN13 as Source of Truth - Migration Plan

## Overview

Migrate from OpenLibrary/Google Books identifiers to ISBN13 as the primary book identifier, with fallback to custom source identifiers for books without ISBN13.

## New URL Structure

| Route           | Description                                                                        |
| --------------- | ---------------------------------------------------------------------------------- |
| `/isbn13/:isbn` | **Primary route** - Books with ISBN13                                              |
| `/alt/:source`  | **Fallback route** - Books without ISBN13 (e.g., `/alt/o-OL123W`, `/alt/g-ABC123`) |
| `/o/:olid`      | **Legacy route** - Triggers on-the-fly migration                                   |
| `/g/:vid`       | **Legacy route** - Triggers on-the-fly migration                                   |

---

## Database Schema Changes

### Current Schema (Legacy)

```typescript
type BookSource = `o-${string}` | `v-${string}`;

type BaseRecord = {
  id: UUID;
  authors: string[];
  title: string;
  createdAt: Date;
  updatedAt: Date;
  source: BookSource;
};
```

### New Schema

```typescript
// New types
type BaseRecord = {
  id: UUID;
  authors: string[];
  title: string;
  createdAt: Date;
  updatedAt: Date;
  isbn13?: string;        // For books with ISBN13
  customSource?: BookSource;  // For books without ISBN13: "o-{workId}" | "v-{volumeId}"
  openlibrary?: { workId: string };   // OpenLibrary Work ID (e.g., "OL123W") for legacy lookups
  googlebooks?: { id: string };       // Google Books Volume ID for legacy lookups
};

type BaseRecordWithISBN13 = BaseRecord & { isbn13: string };
type BaseRecordWithCustomSource = BaseRecord & { customSource: BookSource };

type BookRecord = (BaseRecordWithISBN13 | BaseRecordWithCustomSource) & { type: "book"; ... };
type ReviewRecord = (BaseRecordWithISBN13 | BaseRecordWithCustomSource) & { type: "review"; ... };
```

> [!IMPORTANT]  
> `isbn13` and `customSource` are **mutually exclusive** - a record has one or the other, never both.

> [!NOTE]
> The `openlibrary` and `googlebooks` fields preserve the original source IDs after migration. This allows legacy URLs to still resolve to the correct book.

### IndexedDB Indexes

Add a new migration (version 3) to create indexes for the new fields:

```typescript
(transaction) => {
  const dataStore = transaction.objectStore("data");

  // Primary lookups - compound index for efficient book + reviews query
  dataStore.createIndex("byIsbn13", ["isbn13", "type", "createdAt"]);
  dataStore.createIndex("byCustomSource", ["customSource", "type", "createdAt"]);

  // Legacy URL lookups - simple indexes to find migrated records
  dataStore.createIndex("byOpenLibraryWorkId", "openlibrary.workId");
  dataStore.createIndex("byGoogleBooksId", "googlebooks.id");
};
```

| Index                 | Key Path                                | Purpose                                             |
| --------------------- | --------------------------------------- | --------------------------------------------------- |
| `byIsbn13`            | `["isbn13", "type", "createdAt"]`       | `/isbn13/:isbn` route - fetch book + sorted reviews |
| `byCustomSource`      | `["customSource", "type", "createdAt"]` | `/alt/:source` route - fetch book + sorted reviews  |
| `byOpenLibraryWorkId` | `"openlibrary.workId"`                  | Legacy `/o/:olid` → find migrated record            |
| `byGoogleBooksId`     | `"googlebooks.id"`                      | Legacy `/g/:vid` → find migrated record             |

---

## On-the-Fly Migration Logic

When user visits a legacy URL (`/o/:olid` or `/g/:vid`):

```
1. Search for records with old `source` field matching the URL
2. If found (unmigrated records):
   a. Fetch book details from API (OpenLibrary and Google Books)
   b. Extract ISBN13 or ISBN-10 from API response
   c. Convert ISBN-10 to ISBN-13 if needed (prepend "978" + recalculate check digit)
   d. Clean ISBN from dashes/hyphens
   e. Update record IN-PLACE:
      - Remove `source` field
      - Add `isbn13` (or `customSource` if no ISBN found)
      - Add `openlibrary: { workId }` or `googlebooks: { id }` with original source ID
   f. Update all associated reviews with the same changes
   g. Redirect to new URL (/isbn13/:isbn or /alt/:source)
3. If not found (already migrated or never existed):
   a. Search by `openlibrary.workId` or `googlebooks.id` index
   b. If found → redirect to /isbn13/:isbn or /alt/:source
   c. If not found → show 404
```

### Error Handling

If the API call fails during migration (network error, rate limiting, etc.):

- **Show an error message** to the user
- Do not migrate the record—leave it in legacy format
- User can refresh the page to retry

### ISBN-10 to ISBN-13 Conversion

```typescript
function isbn10ToIsbn13(isbn10: string): string {
  // Remove any dashes
  const clean = isbn10.replace(/-/g, "");

  // Take first 9 digits, prepend 978
  const base = "978" + clean.slice(0, 9);

  // Calculate new check digit
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += parseInt(base[i]) * (i % 2 === 0 ? 1 : 3);
  }
  const checkDigit = (10 - (sum % 10)) % 10;

  return base + checkDigit;
}
```

---

## Type System Changes

### Current BookDetails Types

```typescript
type BookDetailsOpenLibrary = BaseBookDetails & { olid: string };
type BookDetailsGoogleBooks = BaseBookDetails & { vid: string };
```

### New BookDetails Types

```typescript
type BookDetailsWithIsbn = BaseBookDetails & {
  isbn13: string;
};

type BookDetailsWithCustomSource = BaseBookDetails & {
  customSource: string; // "o-{olid}" | "g-{vid}"
};

type BookDetails = BookDetailsWithIsbn | BookDetailsWithCustomSource;
```

### New Type Guards

```typescript
export const isBookDetailsWithIsbn = (book: BookDetails): book is BookDetailsWithIsbn => {
  return "isbn13" in book;
};

export const isBookDetailsWithCustomSource = (
  book: BookDetails
): book is BookDetailsWithCustomSource => {
  return "customSource" in book;
};
```

> [!NOTE]
> The old type guards (`isBookDetailsOpenLibrary`, `isBookDetailsGoogleBooks`) are currently used in `SearchInput.tsx` and `ImportFromGoodReads/`. They should be **removed** in Phase 5 when those files are updated to use the new guards.

---

## Components & Routes to Update

### New Routes (App.tsx)

```typescript
// New canonical routes
<Route path="/isbn13/:isbn" element={<BookDetailsPage />} />
<Route path="/alt/:source" element={<BookDetailsPage />} />

// Legacy routes (lazy loaded for bundle optimization)
<Route path="/o/:olid" element={
  <Suspense fallback={<Loading />}>
    <LegacyOpenLibrary />
  </Suspense>
} />
<Route path="/g/:vid" element={
  <Suspense fallback={<Loading />}>
    <LegacyGoogleBooks />
  </Suspense>
} />
```

### SearchInput.tsx Changes

Update search result links to use new URL format:

```typescript
// Old
const path = isBookDetailsOpenLibrary(result) ? `/o/${result.olid}` : `/g/${result.vid}`;

// New
const path = result.isbn13 ? `/isbn13/${result.isbn13}` : `/alt/${result.customSource}`;
```

---

## Files to Modify

### Core Changes

| File                       | Changes                                                       |
| -------------------------- | ------------------------------------------------------------- |
| `src/services/database.ts` | Add new types, rename legacy types                            |
| `src/types/book.ts`        | Update `BookDetails` types to include `isbn13`                |
| `src/services/api.ts`      | Extract ISBN13 from search results, add ISBN-10→13 conversion |
| `src/services/storage.ts`  | Add methods for new identifiers, migration logic (see below)  |
| `src/App.tsx`              | Add new routes, lazy load legacy routes                       |

### Page Components

| File                              | Changes                                       |
| --------------------------------- | --------------------------------------------- |
| `src/pages/BookDetailsPage.tsx`   | Handle `isbn13` and `customSource` params     |
| `src/pages/LegacyOpenLibrary.tsx` | **[NEW]** Migration + redirect for `/o/:olid` |
| `src/pages/LegacyGoogleBooks.tsx` | **[NEW]** Migration + redirect for `/g/:vid`  |

### Other Components

| File                              | Changes                               |
| --------------------------------- | ------------------------------------- |
| `src/components/SearchInput.tsx`  | Update result links to new URL format |
| `src/pages/MyBooksPage.tsx`       | Update book links                     |
| `src/pages/ReviewsPage.tsx`       | Update book links                     |
| `src/pages/ReadLaterPage.tsx`     | Update book links                     |
| `src/pages/ImportFromGoodReads/*` | Update to use new identifiers         |

### Storage Service Changes (`src/services/storage.ts`)

**New lookup methods:**

```typescript
// Primary route lookups - uses compound indexes for efficient book + reviews query
getBookAndReviewsByIsbn13(isbn13: string): Promise<MaybeBookWithReviews>
getBookAndReviewsByCustomSource(source: string): Promise<MaybeBookWithReviews>

// Legacy URL lookups - find migrated records by original source ID
getRecordByOpenLibraryWorkId(workId: string): Promise<BookRecord | ReviewRecord | null>
getRecordByGoogleBooksId(vid: string): Promise<BookRecord | ReviewRecord | null>
```

**Updated `saveBook` signature:**

```typescript
saveBook(
  authors: string[],
  title: string,
  identifier: { isbn13: string } | { customSource: string },
  summary?: string,
  cover?: string,
  metadata?: {
    openlibrary?: { workId: string };
    googlebooks?: { id: string };
  }
): Promise<void>
```

**In-place migration method:**

```typescript
// Migrates a book and all its reviews from legacy source to ISBN13/customSource
migrateRecordsToIsbn13(
  legacySource: BookSource,
  newIdentifier: { isbn13: string } | { customSource: string },
  metadata: { openlibrary?: { workId: string }; googlebooks?: { id: string } }
): Promise<void>
```

---

## API Changes

### Search Results Enhancement

Both `searchOpenLibrary` and `searchGoogleBooks` need to return ISBN13:

**OpenLibrary**: update the URL to return editions in the response. Example URL: https://openlibrary.org/search.json?q=tender+is+the+flesh&fields=key,title,editions,editions.key,editions.title,editions.description,editions.language,editions.author_name,editions.isbn. Response field docs[].editions.docs[].isbn will contain both ISBN and ISBN13. Example: `["9781982150921","1982150920"]`.

**Google Books**: `item.volumeInfo.industryIdentifiers` contains:

```json
[
  { "type": "ISBN_10", "identifier": "0123456789" },
  { "type": "ISBN_13", "identifier": "9780123456789" }
]
```

### Cover URL Strategy

**OpenLibrary is the primary source** for cover images when fetching by ISBN13. Fall back to Google Books if OpenLibrary doesn't have a cover.

---

## Import/Export Compatibility

### Export Format

Exported records will use the new schema (`isbn13`/`customSource` instead of `source`).

### Import Handling

> [!IMPORTANT]
> `importData` must detect and handle **both** legacy and new formats:
>
> - Legacy: Records with `source` field (e.g., `"o-OL123W"`)
> - New: Records with `isbn13` or `customSource` fields

### LegacyBookSource Type

Rename `BookSource` to `LegacyBookSource` for clarity:

```typescript
// Deprecated - only used for migration
export type LegacyBookSource = `o-${string}` | `v-${string}`;
```

---

## Goodreads Import Changes

The Goodreads CSV has an `ISBN13` field that should be used directly when available:

1. Use `ISBN13` from CSV if present and valid
2. Fall back to `ISBN` field (convert ISBN-10 to ISBN-13 if needed)
3. Fall back to API lookup by title/author if no ISBN

> [!NOTE]
> The `ISBN13` field can sometimes be empty in the CSV, so fallback logic is required.

---

## Migration Order

1. **Phase 1**: Schema & Types
   - Add new types alongside legacy types
   - Update database service to handle both

2. **Phase 2**: API Layer
   - Extract ISBN13 from API responses
   - Add ISBN-10 to ISBN-13 conversion utility

3. **Phase 3**: New Routes
   - Add `/isbn13/:isbn` and `/alt/:source` routes
   - Update `BookDetailsPage` to handle new params

4. **Phase 4**: Legacy Route Handlers
   - Create lazy-loaded migration/redirect components
   - Implement on-the-fly migration logic

5. **Phase 5**: Update Links
   - Update `SearchInput` result links
   - Update all book list pages
   - Update Goodreads import

> [!NOTE]
> **Single deployment**: All phases will be completed and tested locally, then deployed together as one release.

---

## Known Limitations

- **On-the-fly migration only**: Records are only migrated when users visit legacy URLs. There is no batch migration—some records may stay in legacy format indefinitely if never accessed via old URLs.

- **Duplicate ISBN13 handling deferred**: If a user has the same book saved from both OpenLibrary and Google Books, both records may migrate to the same ISBN13. This edge case is not handled in v1 and may result in duplicate book entries. Can be addressed in a future cleanup phase if needed.
