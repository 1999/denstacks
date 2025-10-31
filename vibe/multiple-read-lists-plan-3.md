# Step 3: List Navigation UI

**Overall goal**: Transform the single `read: 0|1` flag on books into a system of named, user-created lists. Books can belong to multiple lists simultaneously. A hardcoded default list ("My Books", ID `98df38ba-3814-490a-8c20-1b597a843686`) replaces the current "read" concept.

## Steps overview

| #     | What ships                                   | Touches                                                           |
| ----- | -------------------------------------------- | ----------------------------------------------------------------- |
| 1     | Types + DB migration + Storage methods       | `database.ts`, `storage.ts`                                       |
| 2     | Routing + My Books page wired to new storage | `App.tsx`, `MyBooksPage.tsx`, `Navbar`                            |
| **3** | **List navigation UI** (you are here)        | `ListHeading`, `MyBooksPage`                                      |
| 4     | Book Details list picker + cleanup           | `BookDetailsPage`, `ListPickerModal`, `database.ts`, `storage.ts` |

**Before this step**: Steps 1–2 must be live (routing in place, My Books page reads from `getBooksByList`).
**After this step**: Ship Step 4 (book details list picker). Users can switch between lists — Step 4 lets them put books into those lists.

**Note**: Lists can be created but not renamed or deleted. Creation happens inline in `ListHeading` via a "+ New list" button.

---

Adds the ability to switch between lists on the My Books page. The active list name is shown as a heading; other lists appear as navigation links alongside it.

## New component

### `src/components/ListHeading.tsx`

Displays the current list name as an `<h2>` heading with the book count, and renders the other lists as pill-shaped `<Link>` elements for navigation.

```tsx
import React from "react";
import { Link } from "react-router-dom";
import { type ListRecord } from "../services/database";

interface ListHeadingProps {
  lists: ListRecord[];
  currentListId: string | undefined;
  totalBooks: number | null;
}

export const ListHeading: React.FC<ListHeadingProps> = ({ lists, currentListId, totalBooks }) => {
  const currentList = lists.find((l) => l.id === currentListId);
  const otherLists = lists.filter((l) => l.id !== currentListId);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <h2 className="text-library-brown-900 font-serif text-xl font-bold">
        {currentList?.name ?? "My Books"}
        {totalBooks !== null && ` (${totalBooks})`}
      </h2>
      {otherLists.length > 0 && (
        <div className="ml-4 flex flex-wrap items-center gap-2">
          {otherLists.map((list) => (
            <Link
              key={list.id}
              to={`/mybooks/${list.id}`}
              className="border-library-brown-300 text-library-brown-600 hover:border-library-brown-500 hover:bg-library-brown-50 rounded-full border px-3 py-0.5 text-sm font-medium transition-colors"
            >
              {list.name}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
```

## Updated page

### `src/pages/MyBooksPage.tsx`

Add state for `lists`. Load lists on mount. Replace the static "Your Reading History" heading with `ListHeading`.

**New state:**

```tsx
const [lists, setLists] = useState<ListRecord[]>([]);
```

**Load lists on mount** (alongside existing book loading):

```tsx
useEffect(() => {
  storage.getLists().then(setLists).catch(captureException);
}, [storage]);
```

**Replace heading:**

```tsx
// Before:
<h2 className="...">Your Reading History ({totalBooks})</h2>
<ViewToggle ... />

// After:
<ListHeading
  lists={lists}
  currentListId={listId}
  totalBooks={totalBooks}
/>
<ViewToggle ... />
```

## What stays the same

- Book display, pagination, view toggle — unchanged.
- Book Details page — unchanged.
- "Mark as read" behavior — unchanged (still adds to default list only).

## Testing

- Heading shows "My Books (N)" for the default list.
- With multiple lists, other lists appear as pill links next to the heading.
- Clicking a pill navigates to that list's URL.
- With only the default list, no pills are shown.
