# Step 4: Book Details List Picker + Cleanup

**Overall goal**: Transform the single `read: 0|1` flag on books into a system of named, user-created lists. Books can belong to multiple lists simultaneously. A hardcoded default list ("My Books", ID `98df38ba-3814-490a-8c20-1b597a843686`) replaces the current "read" concept.

## Steps overview

| #     | What ships                                            | Touches                                                           |
| ----- | ----------------------------------------------------- | ----------------------------------------------------------------- |
| 1     | Types + DB migration + Storage methods                | `database.ts`, `storage.ts`                                       |
| 2     | Routing + My Books page wired to new storage          | `App.tsx`, `MyBooksPage.tsx`, `Navbar`                            |
| 3     | List navigation UI                                    | `ListHeading`, `MyBooksPage`                                      |
| **4** | **Book Details list picker + cleanup** (you are here) | `BookDetailsPage`, `ListPickerModal`, `database.ts`, `storage.ts` |

**Before this step**: Steps 1–3 must be live.
**After this step**: The feature is complete.

**Note**: Lists can be created but not renamed or deleted. Creation happens inline in `ListHeading` via a "+ New list" button.

---

## Part A: List Picker

Replaces the standalone "Mark as read" button with a combined interaction that adapts based on how many lists the user has.

**Single list** (`lists.length === 1`, i.e. only "My Books"): the existing "Mark as read" button works exactly as today — calls `toggleBookRead` which adds/removes the book from the default list. No UI change.

**Multiple lists** (`lists.length > 1`): the "Mark as read" button is replaced by a "Add to lists" button that opens the list picker modal. The user selects which lists the book belongs to; checking at least one list means the book is "read" (visible on My Books); unchecking all removes it from all lists.

### New component: `src/pages/BookDetailsPage/ListPickerModal.tsx`

A checkbox modal where users select which lists a book belongs to. Use the existing div-based modal pattern (see `ReadLaterReasonModal`).

```tsx
interface ListPickerModalProps {
  isOpen: boolean;
  book: BookRecord;
  lists: ListRecord[];
  onUpdateLists: (listIds: string[]) => Promise<void>;
  onClose: () => void;
}

export const ListPickerModal: React.FC<ListPickerModalProps> = ({
  isOpen,
  book,
  lists,
  onUpdateLists,
  onClose,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(book.lists ?? []);

  // Reset when book changes
  useEffect(() => {
    setSelectedIds(book.lists ?? []);
  }, [book.lists]);

  const toggle = (listId: string) =>
    setSelectedIds((prev) =>
      prev.includes(listId) ? prev.filter((id) => id !== listId) : [...prev, listId]
    );

  const handleSave = async () => {
    await onUpdateLists(selectedIds);
    onClose();
  };

  // ... modal JSX
};
```

### Updated page: `src/pages/BookDetailsPage/BookDetailsPage.tsx`

**New state:**

```tsx
const [lists, setLists] = useState<ListRecord[]>([]);
const [showListPicker, setShowListPicker] = useState(false);
```

**Load lists on mount:**

```tsx
useEffect(() => {
  storage.getLists().then(setLists).catch(captureException);
}, [storage]);
```

**Replace the "Mark as read" button conditionally:**

```tsx
{lists.length > 1 ? (
  <>
    <button onClick={() => setShowListPicker(true)}>
      <TagIcon className="h-5 w-5" />
      Lists ({bookRecord.lists?.length ?? 0}/{lists.length})
    </button>
    <ListPickerModal
      isOpen={showListPicker}
      book={bookRecord}
      lists={lists}
      onUpdateLists={async (listIds) => {
        await storage.setBookLists(bookRecord, listIds);
        setBookRecord({ ...bookRecord, lists: listIds });
      }}
      onClose={() => setShowListPicker(false)}
    />
  </>
) : (
  // existing "Mark as read" button — unchanged
  <MarkAsReadButton ... />
)}
```

### Edge cases

**Book removed from all lists**: The book stays in the database (reviews are preserved) but is no longer visible on any My Books list. It remains accessible via search or its direct `/isbn13/...` / `/alt/...` URL.

**Export and WebRTC sync**: Both must filter out book records where `lists` is empty or missing. Reviews for those books are still exported/synced (they contain independent data). Filter condition: `record.type !== "book" || (record.lists && record.lists.length > 0)`.

---

## Part B: Cleanup

Removes backward-compatibility shims added during the transition. Ship once Part A is stable in production.

### `src/services/database.ts`

**Add `deleteIndex` to Migration 5** (already the last migration, not yet in production):

```typescript
// Migration 5: Add list support
// ...existing code...
dataStore.deleteIndex("byReadStatus"); // created in Migration 1, now unused
```

**Remove `ReadBookRecord` type** — it relied on `read: 1` which no longer exists:

```typescript
// Delete this:
export type ReadBookRecord = Omit<BookRecord, "read"> & {
  read: 1;
};
```

### `src/services/storage.ts`

**Remove `toogleBookRead`** — all callers should now use `addBookToList` / `removeBookFromList`.

**Remove `getReadBooks`** — all callers should use `getBooksByList`.

Find all usages first:

```
grep -r "toogleBookRead\|getReadBooks" src/
```

Each callsite needs to be updated before the method is deleted.

---

## Testing

- With only "My Books": the existing "Mark as read" button is shown and behaves as before.
- After creating a second list: the "Mark as read" button is replaced by a "Lists (X/Y)" button.
- Clicking "Lists" opens the modal with checkboxes for all lists.
- Checking/unchecking and saving updates the book's list membership.
- Navigating to a list on My Books shows books added to it.
- Removing a book from all lists — book disappears from all list views but still accessible via search and direct URL.

## Pre-ship checklist (cleanup)

- [ ] No callers of `toogleBookRead` remain in the codebase.
- [ ] No callers of `getReadBooks` remain in the codebase.
- [ ] `ReadBookRecord` type has no remaining usages.
- [ ] Export excludes book records with empty/missing `lists`.
- [ ] WebRTC sync excludes book records with empty/missing `lists`.
- [ ] TypeScript build passes cleanly after removals.
- [ ] E2E tests pass.
