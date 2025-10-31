Let's work on a new feature: marking book as read and unread.
Here are my draft notes for the implementation.

# Database changes

Existing records with "type: book" can have one optional more field - "read" (number, 0 or 1). When a book is marked as read, add this field to the record.

## Database migration 1: Update "type: book" records

- walk through all records with "type: book" (use "byUniqueSourceLatestReview" for it)
- use the "source" field
- find reviews with the same "source" (use "bySource" index for this)
  - if any reviews exist add "read=1" to the record
- add "updatedAt" field with current date
- update the record

## Database migration 2: add another index to fetch books by "read" status

- add an index "byReadStatus" with keyPath ["type", "read", "updatedAt"]

# UI changes

## New nav menu item

- Add top level menu item: "My books". The "/" URL should point at this page.
- The UI for the new page should be identical to the "Reviews" page. But it should use the new index "byReadStatus" to get the list of the books.
- Existing "Reviews" menu item should get a new URL "/reviews". Rename menu item to "My reviews"
- Changes to nav menu highlighted active item: show "My books" as active when user is on the BookDetails page.

## Book details

- When there are no reviews for the book, show two buttons: "I've read this book" and "I've read this book and want to write review". When user clicks on the first button, mark the book as read and redirect to the "My books" page. When user clicks on the second button, show the review form UI. When user submits the review, save it, mark the book as read and redirect to the "My books" page.
  - Think about the UX here. If there's a better way to display the actions, go for it. Consider using a single button that toggles between "Read" and "Write Review".
- When there are reviews for the book, don't make any changes to existing UI.
