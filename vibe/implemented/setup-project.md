# Top-level instructions

- We're building a frontend book reviews app using React and TypeScript.
- We're using Vite as our build tool.
- We're using TypeScript for type safety and better code organization.
- We're using React Router for routing and navigation (Bundle splitting: route-based code splitting)
- We're using IndexedDB for data storage. As a library for IndexedDB, we're using "idb".
- We're using Fetch API for making and handling HTTP requests.
- We're using OpenLibrary and Google Books API for book data.
- We're using Tailwind CSS for styling and layout.
- We're using ESLint for code linting and formatting.
- We're using Prettier for code formatting.
- We're using Catalyst UI for component library.
- We're using Sentry for error tracking and monitoring.

- We're not using Storybook (yet) for component development and documentation.
- We're not using any unit or integration testing.
- We're not adding service workers at this stage.

VERY IMPORTANT: this site/frontend will not display different users' reviews.
It will display only current user's reviews.

# Data layer

All book reviews should be stored inside IndexedDB.
Synchronisation of the local IndexedDB with some remote server will be done later.
When an app is launched, the IndexedDB should be initialized and a unique identifier should be generated for the device.
Device ID generation: crypto.randomUUID() on first launch

The data should be organised in this way:

IndexedDB database name: bookreviews, version 1
Store: data (use autoIncrement ID as a primary identifier)
Fields:

- (required) authors: array of strings
- (required) title: string
- (required) deviceId: UUID
- (required) version: number (use 1 (number) for all records)
- (required) createdAt: Date
- (optional) olid: OpenLibrary ID: string
- (optional) vid: Google Books Volume ID: string
- (optional) reviewId: UUID
- (optional) rating: number
- (optional) review: string

Indexes:

- books (get book and reviews by author and title - no unique records, sort by createdAt)
- reviews (get records with non-empty reviewId, sort by createdAt)

# UI

The user interface should be designed using Catalyst UI components and styled using Tailwind CSS.
The UI should be responsive and accessible.
The index page should be a list of user reviews where each review forms a block with a book author and title as a heading, followed by user review (text).
There should be a search input bar (full page width) at the top of the page that should allow searching in OpenLibrary and Google Books API, and among user local reviews.
User should be able to switch between search modes using Catalyst Switch (https://catalyst.tailwindui.com/docs/switch) component.
When a user is in the search in internet mode (OpenLibrary and Google Books), component should fetch the data from these APIs and display results in autocomplete.
When a user is in the search in local mode, component should fetch the data from the local IndexedDB.
When a user selects a book, they should be navigated to the "Book save redirect" page.
When there are no reviews in the database, a message should be displayed to the user followed by a search bar.
Default search mode should be internet.
When search results are empty, show "No results found" in the autocomplete.

Add a large (500px height) footer section with a different colour with a number of fake links.
Later we will put links there like "Contacts", "FAQ", etc.

## 404 UI

Special generic UI for specific cases.
Display a large "Not found" heading with a message "The page you are looking for does not exist."

## 500 UI

Special generic UI for specific cases.
Display a large "Unexpected error" heading with a message "An unexpected error occurred."

## Search Functionality

Search debouncing: Delay before API calls (300ms)
Autocomplete behavior: show max 10 results, minimum 3 characters to trigger
Local search: mock empty response for now
Search result autocomplete formatting: display title and author

## Form Details

1-10 rating is optional
Review has no maximum length. Minimum length is 1 character.
On review submit, save it into database and display alongside other reviews.

## Loading & Error States

Error boundaries: Catch React errors on top level. Display a "500 UI" error
Offline behavior: out of scope (assume there's always internet connection)

## Book Cover Handling

When cover is not available, do not display it.

# Multiple authors display

Authors array display: Join with ", " or " & " for last author. Example: ["Jane Doe", "John Smith"] → "Jane Doe & John Smith"

# URLs structure

## Index page (http://domain.tld/)

This page should be a list of reviews where each review forms a block with a book author and title as a heading, followed by user review (text).
Pagination should be implemented using "Load more" button at the bottom of the page.

## Book save redirect page (http://domain.tld/save-olid/<olid>, http://domain.tld/save-vid/<vid>)

Depending on the URL, fetch content either from OpenLibrary API or Google Books API, and save it to the database. Redirect to the "Book details page" afterwards.
While fetching data, display a loading spinner.

## Book details page (http://domain.tld/<author>/<title>)

Author and title should be urlencoded.
This page should display detailed information about a book, including its title, author, cover image, and a summary of the book's content.
If the book information is not available in the database, display a "404 UI".
Under the book details, display user reviews for this book sorted by created date.
Under the user reviews, display a form for creating a new review.
Form should contain only two fields: a text area for the user's review, rating (stars from 1 to 10) and a submit button.
URL encoding strategy for book titles with spaces/punctuation

# API Integration

Let's assume API for Google Books will be available as a global variable window.GOOGLE_BOOKS_API_TOKEN.
For OpenLibrary, use Search API (https://openlibrary.org/dev/docs/api/search) with JSON response format.
Use 3 retries with exponential backoff for API calls.
Don't cache API responses.
Treat 429 responses like 5xx - retry until MAX_RETRIES reached.

# User Flows

## How user adds new reviews (from search results? manual entry?)

1. User searches for the book by title or author, selects it in the autocomplete.
2. If the selected book is from the local database, user gets redirected to "Book details page". Otherwise, user gets redirected to "Book save redirect page" that saves the book details into the database and user still gets redirected to "Book details page".
3. "Book details page" displays book details, existing user reviews and a form to add a new review.

## Can users edit existing reviews? Delete them?

No

# Data Validation & Forms

We will later save user reviews input into the database as a "draft" every 5 seconds.
Now, don't do anything.

# Compatibility

- Target modern (baseline) browsers

# Security

- No external links allowed.
- No user input sanitization as everything is stored inside the local database.

# Accessibility (WCAG 2.1 AA)

- Keyboard navigation: tab order, focus management
- Screen reader support: ARIA labels, semantic HTML
- Color contrast: text readability, color-blind friendly
- Focus indicators: visible focus states
- Alternative text: book covers

# Content & Copy

- Error messages: user-friendly, actionable
- Empty states: encouraging, helpful guidance
- Placeholder text: realistic examples
