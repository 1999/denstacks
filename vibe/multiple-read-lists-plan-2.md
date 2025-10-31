# Step 2: Routing + My Books Page

**Overall goal**: Transform the single `read: 0|1` flag on books into a system of named, user-created lists. Books can belong to multiple lists simultaneously. A hardcoded default list ("My Books", ID `98df38ba-3814-490a-8c20-1b597a843686`) replaces the current "read" concept.

## Steps overview

| #     | What ships                                 | Touches                                                           |
| ----- | ------------------------------------------ | ----------------------------------------------------------------- |
| 1     | Types + DB migration + Storage methods     | `database.ts`, `storage.ts`                                       |
| **2** | **Routing + My Books page** (you are here) | `App.tsx`, `MyBooksPage.tsx`, `Navbar`                            |
| 3     | List navigation UI                         | `ListHeading`, `MyBooksPage`                                      |
| 4     | Book Details list picker + cleanup         | `BookDetailsPage`, `ListPickerModal`, `database.ts`, `storage.ts` |

**Before this step**: Step 1 must be live (`ListRecord` type, `DEFAULT_LIST_ID`, DB indexes, and all storage methods).
**After this step**: Ship Step 3 (list management UI).

---

Changes the URL structure and wires `MyBooksPage` to the new storage methods. The root `/` redirects to the default list — existing bookmarks and links still work via redirect.

## What changes

### `src/App.tsx`

Replace the root route and add the `/mybooks/:listId` route:

```tsx
// Before:
<Route path="/" element={<MyBooksPage />} />

// After:
<Route path="/" element={<Navigate to={`/mybooks/${DEFAULT_LIST_ID}`} replace />} />
<Route path="/mybooks/:listId" element={<MyBooksPage />} />
```

Add imports:

```tsx
import { Navigate } from "react-router-dom";
import { DEFAULT_LIST_ID } from "./services/database";
```

### `src/pages/MyBooksPage.tsx`

Replace `storage.getReadBooks()` calls with `storage.getBooksByList(listId)`. Read `listId` from URL params.

Key changes:

- Add `const { listId } = useParams<{ listId: string }>();`, throw if `listId` is empty.
- Replace all `storage.getReadBooks(...)` calls with `storage.getBooksByList(listId, ...)`
- The rest of the page (rendering, pagination, empty state, view toggle) stays identical.

```tsx
import { useParams } from "react-router-dom";
// ... existing imports ...

export const MyBooksPage: React.FC = () => {
  const { listId } = useParams<{ listId: string }>();
  // Replace storage.getReadBooks → storage.getBooksByList(listId!, ...)
  // Everything else stays the same
};
```

### `src/components/Navbar.tsx` (or wherever the "My Books" nav link lives)

Update the link from `/` to `/mybooks/${DEFAULT_LIST_ID}`:

```tsx
import { DEFAULT_LIST_ID } from "../services/database";

// Before:
<Link to="/">My Books</Link>

// After:
<Link to={`/mybooks/${DEFAULT_LIST_ID}`}>My Books</Link>
```

## What stays the same

- The page itself looks identical — no new UI elements yet.
- All existing behavior (pagination, view mode, empty state, welcome hero) unchanged.
- Bookmarks to `/` automatically redirect to the default list.

## Testing

- Navigating to `/` should redirect to `/mybooks/98df38ba-3814-490a-8c20-1b597a843686`.
- The My Books page should load the same books as before.
- Pagination and view toggle should work as before.
- Navbar "My Books" link should go to the new URL.
