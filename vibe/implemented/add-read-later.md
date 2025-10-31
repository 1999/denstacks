Let's work on a new feature: "read later" for each book, similar to "read" feature.
Here are my draft notes for the implementation.

# Database changes

Existing records with "type: book" can have one optional more field - "later" (number, 0 or 1). When a book is marked as read later, add this field to the record with "later=1"

## Database migration: add another index to fetch books by "read" status

- add an index "byReadLater" with keyPath ["type", "later", "updatedAt"]

# UI changes

## New nav menu item

- Add top level menu item after "My reviews" but before "Settings": "Read later" with a URL "/later".
- The UI for the new page should be identical to the "My books" page. But it should use the new index "byReadLater" to get the list of the books.
- Changes to nav menu highlighted active item when user is on the BookDetails page:
  - when the book has both "later=1" and "read=1", show "My books" as active
  - when the book has "later=1", show "Read later" as active
  - otherwise show "My books" as active

## Book details

- Change buttons on the book details page: currently, we display either two buttons ("Mark as read" and "Write a review") or one button ("Write another review") depending on whether the book has reviews or not. Let's change this to setup to two buttons: "Mark as read" and "Read later".
- When user clicks on "Mark as read", mark the book as read and redirect to the "My books" page.
- When user clicks on "Read later", mark the book as read later and redirect to the "Read later" page.
- Review form should be always visible ("showReviewForm", we won't need it anymore)
- Think deep if this UI is a good idea. Suggest alternatives if you can think of any.
