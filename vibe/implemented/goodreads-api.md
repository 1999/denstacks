# Problem

Data in Google Books API and Openlibrary is often stale.
Search by book title often produces quite results.
Books descriptions are often missing.
Books titles are transliterated.

# Solution

Use Goodreads database to enrich search results and display more information about books.

# Important note regarding Goodreads

Goodreads doesn’t provide public API.
It still has a GraphQL API which is authentication protected with a JWT token that expires after 5 minutes.

# Important note regarding DenStacks UI

We’re not making any changes to DenStacks UI.
We need to add one more source of data to existing Google Books API and Openlibrary.
We shouldn't extend `CustomBookSource` - it will only support Google Books API and Openlibrary.

# Required changes

## Implement Cloudflare worker-based API endpoint `POST /api/goodreads/search`

This endpoint will be used by DenStacks frontend to search for books in Goodreads database.
Implementation of the endpoint defined in `functions/api/goodreads/search.ts`:

- check if search query has already been saved in KV storage "goodreads" under "search:<query>" key
  - if yes, return cached results
  - if no, query Goodreads GraphQL API (see details below) and save results in KV storage (see details below)

Goodreads GraphQL API is available at `https://kxbwmqov6jgg3daaamb744ycu4.appsync-api.us-east-1.amazonaws.com/graphql`
Introspected GraphQL schema is located at the root of current repository: "goodreads-schema.graphql"
For search, we should use "getSearchSuggestions" query.

We should manually construct the GraphQL query based on the schema. The query should look something like:

```graphql
query GetSearchSuggestions($query: String!) {
  getSearchSuggestions(query: $query) {
    edges {
      ... on SearchBookEdge {
        node {
          title
          description(stripped: true)
          imageUrl
          details {
            isbn13
          }
        }
      }
    }
  }
}
```

(Note: Code generation `npm run goodreads:generate-graphql-types` is a manual step and should be run if schema changes or types are needed).

### Save results in KV storage

Results should be saved in KV storage "goodreads" under "search:<query>" key.
Filter out result items that don't have "details.isbn13" field.
TTL should be 1 week.

### Goodreads GraphQL authentication

Every GraphQL API request should contain an "Authorization" header with the JWT token as a value.
Here's how we should get the token for request:

- Step 1: Check if KV storage "goodreads" has a "token" key
  - if yes, use this token
  - if no, try to get it from environment variable `GOODREADS_JWT`
    - if available, use it
    - if not available, return a 500 error with message "Goodreads JWT token is not available"
- Step 2: Make GraphQL request with "Authorization" header and token from previous step
  - if response is 401:
    - refresh token (see instructions below), save new token into KV storage
    - retry the request with new token. if it still fails, return a 500 error with message "Failed to fetch with refreshed Goodreads JWT token"
  - if response is successful, return the data

### How to refresh Goodreads JWT token

Send a request to "/authenticate" endpoint.
Response body will contain JWT token.

Cookies for this request must be provided via the `GOODREADS_SESSION_COOKIES` environment variable.

```javascript
// GOODREADS_SESSION_COOKIES should contain the full cookie string
const cookie = env.GOODREADS_SESSION_COOKIES;

fetch("https://www.goodreads.com/authenticate", {
  headers: {
    accept: "application/json, text/plain, */*",
    "accept-language": "en-GB,en-US;q=0.9,en;q=0.8,ru;q=0.7",
    "if-none-match": 'W/"2f5-wZ966ou3djhrdDKhqpTViD64/tw"',
    priority: "u=1, i",
    "sec-ch-ua": '"Not(A:Brand";v="8", "Chromium";v="144", "Google Chrome";v="144"',
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": '"macOS"',
    "sec-fetch-dest": "empty",
    "sec-fetch-mode": "cors",
    "sec-fetch-site": "same-origin",
    cookie: cookie,
    Referer: "https://www.goodreads.com/",
  },
  body: null,
  method: "GET",
});
```

If response is not 200, return a 500 error with message "Failed to refresh Goodreads JWT token".

## Use `POST /api/goodreads-search` endpoint in `searchBoth` function

This will be a third data source. We should display results from all three sources.
We should put this call in parallel with existing calls to Google Books API and Openlibrary, and place it first.

## Use `POST /api/goodreads-search` endpoint in `getBookByIsbn` function

This will be a third data source.
We should put this call in parallel with existing calls to Google Books API and Openlibrary, and place it first.
Search query will be just the ISBN13.
If response has zero items, we should return response from the first "fulfilled" data source.
