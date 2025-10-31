# Step 1: Types + DB Migration + Storage Methods

**Overall goal**: Transform the single `read: 0|1` flag on books into a system of named, user-created lists. Books can belong to multiple lists simultaneously. A hardcoded default list ("My Books", ID `98df38ba-3814-490a-8c20-1b597a843686`) replaces the current "read" concept.

## Steps overview

| #     | What ships                                                | Touches                                                           |
| ----- | --------------------------------------------------------- | ----------------------------------------------------------------- |
| **1** | **Types + DB migration + Storage methods** (you are here) | `database.ts`, `storage.ts`                                       |
| 2     | Routing + My Books page wired to new storage              | `App.tsx`, `MyBooksPage.tsx`, `Navbar`                            |
| 3     | List navigation UI                                        | `ListHeading`, `MyBooksPage`                                      |
| 4     | Book Details list picker + cleanup                        | `BookDetailsPage`, `ListPickerModal`, `database.ts`, `storage.ts` |

**Before this step**: Nothing. This is the first step.
**After this step**: Ship Step 2 (routing).

---

The migration and storage method updates ship together. The migration removes the `read` field from all existing books — if `toogleBookRead` were left unchanged, any "mark as read" action between the two deploys would re-introduce `read` on books that were just cleaned up. Shipping them atomically avoids that window.

No UI changes. Safe to ship alone — existing behavior unchanged from the user's perspective.

## What changes

### `src/services/database.ts`

**Add constant** (top of file, after imports):

```typescript
export const DEFAULT_LIST_ID = "98df38ba-3814-490a-8c20-1b597a843686";
```

**Add `ListRecord` type** (after `ReviewRecord`):

```typescript
export type ListRecord = {
  type: "list";
  id: UUID;
  name: string;
  createdAt: Date;
  updatedAt: Date;
};
```

**Update `BookRecord`** — add `lists` field, remove `read`:

```typescript
export type BookRecord = (BaseRecord | LegacyBaseRecord) & {
  type: "book";
  lists?: string[]; // list IDs this book belongs to
  later?: number;
  readLaterReason?: string;
  summary?: string;
  cover?: string;
};
```

**Add Migration 5** (append to `databaseMigrations` array):

```typescript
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
        cursor.update(
          read === 1
            ? { ...rest, lists: [DEFAULT_LIST_ID] }
            : rest
        );
      }
      cursor.continue();
    }
  };
},
```

### `src/services/storage.ts`

**Add list query and management methods** (add to `StorageService` class):

```typescript
// ============ List Management ============

async getLists(): Promise<ListRecord[]> {
  return this.db.getOneStore<ListRecord>("data", {
    indexName: "byListCreatedAt",
    range: IDBKeyRange.bound(
      ["list", new Date("1970-01-01")],
      ["list", new Date("2099-12-31")]
    ),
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
    id: crypto.randomUUID(),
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

  await this.db.deleteFromStore("data", [
    { keyPath: ["type", "id"], key: ["list", listId] },
  ]);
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
```

**Update `addReview`** — add book to default list instead of only setting `read: 1`:

Replace the final line of `addReview`:

```typescript
// Before:
await this.toogleBookRead(book, 1);

// After:
await this.addBookToList(book, DEFAULT_LIST_ID);
```

**Update `toogleBookRead`** — write to `lists` instead of `read`:

```typescript
async toogleBookRead(book: BookRecord, read: 0 | 1): Promise<void> {
  if (read === 1) {
    await this.addBookToList(book, DEFAULT_LIST_ID);
  } else {
    await this.removeBookFromList(book, DEFAULT_LIST_ID);
  }
}
```

The `read` field was removed by the migration. `toogleBookRead` no longer writes it. All callers that relied on `read: 1` for querying books should migrate to `getBooksByList`; the `getReadBooks` wrapper below handles this in the interim.

**Update `getReadBooks`** — delegate to `getBooksByList`:

```typescript
async getReadBooks(
  limit?: number,
  offset: number = 0
): Promise<{ records: BookRecord[]; total: number }> {
  return this.getBooksByList(DEFAULT_LIST_ID, limit, offset);
}
```

## Edge cases

**Adding a review** automatically adds the book to the default list (via `addBookToList` inside `addReview`). This mirrors the old `read: 1` behavior.

**Read Later interaction**: The existing `toggleBookReadLater` code removes a book from Read Later when it's marked as read. After this step, "marked as read" means "added to the default list via `toogleBookRead(book, 1)`". No change to the Read Later logic is needed — it already calls `toogleBookRead`.

## What stays the same

- `MyBooksPage` still calls `storage.getReadBooks()` — it keeps working.
- All existing handlers that call `toogleBookRead` keep working.
- No routes, no UI components change.

## Testing

- Mark a book as read → it should appear on My Books page.
- Add a review → book should appear on My Books page.
- Unmark a book as read → it should disappear from My Books page.
- In DevTools → Application → IndexedDB → `bookreviews` → `data`:
  - A record with `type: "list"` and the default ID should exist.
  - Books that were `read: 1` should now have `lists: ["98df38ba-..."]` and no `read` field.
  - Books that were `read: 0` should have no `read` field.
  - Two new indexes: `byList` and `byListCreatedAt`.
  - Book records should have `lists: ["98df38ba-..."]` (or empty `lists: []`) instead of a `read` field.
