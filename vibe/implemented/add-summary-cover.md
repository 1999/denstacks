Let's work on a new feature: displaying summary and book covers (image).
Here are my draft notes for the implementation.

# Database changes

- Existing records with "type: book" can have two more optional more field: "summary" (string) and "cover" (string). Cover if exists will be a base64 encoded image.
- Database migration: update last migration: remove all records with "type: book"

# Details on fetching

- How to fetch book cover from OpenLibrary API: book object can contain a field "covers" which is an array of cover IDs. Use the first cover ID to fetch the cover image from OpenLibrary API. The URL to fetch a cover should be https://covers.openlibrary.org/b/ID/<cover-id>-M.jpg?default=false. This URL response should return an image (binary) response. When response is 404, we should treat response like there's no cover.
- How to fetch book cover from Google Books API: book object ("volumeInfo") can contain a field "imageLinks" which is an object with "thumbnail" field. Use the value of this field to fetch the cover image from Google Books API. This URL response should return an image (binary) response. When response is 404, we should treat response like there's no cover.
- How to fetch book summary from OpenLibrary API: book object can contain a field "description" which is a string.
- How to fetch book summary from Google Books API: book object ("volumeInfo") can contain a field "description" which is a string.

# Details on storing

- When fetching a cover, base64 encode it and store in the "cover" field.
- Covers can have different sizes. Don't resize them, just save them as is.

# UI changes

- My books and read later pages: each book card should display the cover if exists, otherwise display a placeholder image.
- Book details page: display the cover if exists, otherwise display nothing. Display summary if it exists as a quote/italic text.
