# Implement Cloudflare CORS Proxy for Images

## Goal Description

The Google Books API returns image URLs that do not support CORS headers, making it impossible to fetch them directly in the browser (e.g., for converting to Base64 to store in IndexedDB). We will implement a Cloudflare Pages Function to act as a proxy. The application will request the image from this function, which will fetch the image server-side and return it with full access, effectively bypassing the browser's CORS restrictions.

## User Review Required

> [!IMPORTANT]
> This solution relies on Cloudflare Pages Functions. Ensure your deployment environment supports this (standard Cloudflare Pages does). Local development requires `wrangler` to simulate the functions.

## Proposed Changes

#### [MODIFY] package.json

Update the `dev` script to use `wrangler pages dev` so that local development includes the Cloudflare Functions environment.

- Change `"dev": "vite"` to `"dev": "wrangler pages dev -- vite"` (or add a separate script if preferred).

### Cloudflare Functions

#### [NEW] api/proxy-image.ts

Create a new serverless function that:

1.  **Security**: Checks the `Origin` header to ensure the request comes from our application (or localhost).
2.  **Security**: Validates that the `url` parameter falls within an allowed list of domains (e.g., `*.googleusercontent.com`, `books.google.com`) to prevent general proxy abuse.
3.  Accepts a `url` query parameter.
4.  Validates the URL (basic check).
5.  Fetches the target URL.
6.  Returns the image response to the client.

### Service Layer

#### [MODIFY] api.ts

Update `getBookByVid`:

1.  In `getBookByVid`, attempt to fetch the cover image using the new proxy.
2.  Use a helper to construct the proxy URL: `/api/proxy-image?url=${encodeURIComponent(googleImageUrl)}`.
3.  Ensure the retrieved image is converted to Base64 and assigned to the `cover` property of `BookDetails`.

## Verification Plan

### Automated Tests

- None planned.

### Manual Verification

1.  **Positive Test**: Verify images load correctly in the app using the new dev command.
2.  **Negative Test (Origin)**: Use `curl` without an origin or with a fake origin to ensure the proxy rejects the request.
3.  **Negative Test (Domain)**: Try to proxy a non-Google image URL to ensure it is rejected.
