# Adding a read later reason

## Goal

Currently, when a book is added to "read later" list, it is unclear why the user added it to the list. The goal is to add a "reason" string field to the "read later" list that allows the user to add a reason why they want to read the book.

## Database changes

Make changes to `BookRecord` records: add a new optional field `readLaterReason` of type string (max 1000 characters).

## UI changes

### 1. "Add to Read Later" overlay

When a user clicks "Add to Read Later" button, show an overlay modal allowing user to enter a reason why they want to read the book.

**Overlay requirements:**

- Create a new overlay/modal component (no existing overlay component in project - find a React Tailwind overlay component to use)
- Show a single-line text input for the reason
- Display character count next to the input (similar to how `BookDetailsView.tsx` shows "Minimum 1 character required" under the review textarea - see line 320)
- Maximum 1000 characters
- Make it clear the reason is optional (e.g., placeholder text or label)
- Show both "Save" and "Cancel" buttons
- Clicking outside the overlay or pressing Escape should cancel the action entirely (do NOT save the book to Read Later)

**Note:** Editing the reason after saving is out of scope. Users can only add a reason when initially adding a book to "Read Later".

### 2. "Remove from Read Later" behavior

When a user clicks "Remove from Read Later" button, delete the `readLaterReason` from the `BookRecord`.

### 3. "Read Later" page display

In the "Read later" page, show the reason under the book title and author.

- Reference how review text is displayed in the "Reviews" page (`ReviewsPage.tsx`)
- If no reason was provided, hide the reason section entirely (don't show "No reason provided" or similar)
