# MyBookReview

A privacy-focused, offline-first personal book review and reading list PWA. Track books you've read, write reviews, and maintain a reading list.

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test

# Deploy to Cloudflare Pages
npm run deploy
```

## Stack

- **Frontend:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS 4 + Catalyst UI
- **Storage:** IndexedDB (offline-first, custom Sklad wrapper)
- **Backend:** Cloudflare Pages Functions
- **Sync:** WebRTC peer-to-peer with Cloudflare KV signaling
- **Monitoring:** Sentry + Mixpanel

## Features

- **Book Search:** Integrated with OpenLibrary, Google Books, and Goodreads APIs
- **Barcode Scanner:** ISBN-13 detection using WASM-based barcode detection
- **Cross-Device Sync:** Real-time synchronization via WebRTC (no centralized server)
- **Offline-First:** All data stored locally in IndexedDB
- **Import:** Support for Goodreads, Storygraph, and local backups
- **PWA:** Works offline with service worker and asset caching

---

## Development

### Commands

```bash
# Type checking - ALWAYS use this, not `npx tsc --noEmit`
npm run typecheck

# Local development (frontend only, no Cloudflare Functions)
npm run dev

# Local development with Cloudflare Functions (requires 2 terminals)
# Terminal 1: Build and watch for changes
npm run watch:cloudflare
# Terminal 2: Serve with Cloudflare emulator
npm run dev:cloudflare

# Linting and formatting
npm run lint
npm run prettier

# Testing
npm test              # Run unit tests once
npm run test:watch    # Run unit tests in watch mode
npm run test:e2e      # Run Playwright E2E tests

# Generate types
npm run cloudflare:generate-types  # Generate Cloudflare Workers types
npm run typia:generate             # Generate Typia runtime validators
npm run goodreads:generate-graphql-types  # Generate Goodreads GraphQL types (requires JWT)

# Deployment
npm run deploy   # Deploy to production (Cloudflare Pages)
npm run preview  # Deploy preview build to preview branch
```

### Code Style

- **Named Exports Only:** Use named exports, not default exports
  ```ts
  // Good
  export const BarcodeScanner: React.FC = () => { ... }
  // Bad
  export default BarcodeScanner;
  ```

- **No Barrel Files:** Import directly from source files, not `index.ts` re-exports
  ```ts
  // Good
  import { BookDetailsPage } from "./pages/BookDetailsPage/BookDetailsPage";
  // Bad
  import { BookDetailsPage } from "./pages/BookDetailsPage";
  ```

- **URL Construction:** Always use `URL` and `URLSearchParams` APIs
  ```ts
  // Good
  const params = new URLSearchParams({ type: "answer", id: code });
  const response = await fetch(`/api/sync?${params.toString()}`);
  // Bad
  const response = await fetch(`/api/sync?id=${code}&type=answer`);
  ```

- **No Non-Null Assertions:** Be explicit about null checks
  ```ts
  // Good
  if (!this.pc) {
    throw new Error("Unexpected state: RTCDataChannel is empty");
  }
  // Bad
  if (this.pc!.iceGatheringState === "complete") { ... }
  ```

- **E2E Testing:** Only for critical happy paths. Use unit tests for everything else.

---

## Architecture

### Data Model & Storage

#### Book Identifiers

The app uses a dual-identifier system:

1. **ISBN13** (preferred): Books are primarily identified by ISBN13 when available
2. **Custom Source** (fallback): For books without ISBN, uses:
   - `e-{EDITION_ID}` for OpenLibrary editions
   - `v-{VOLUME_ID}` for Google Books volumes

**Legacy records** may have a `source` field (from pre-migration) with `o-{WORK_ID}` or `v-{VOLUME_ID}`. These are gradually migrated to the new system.

#### Key Types

- `BookRecord`: Book metadata (title, authors, cover, read status, read later flag)
- `ReviewRecord`: User reviews with rating, device sync metadata, and deletion tracking
- `BaseRecordWithISBN13` / `BaseRecordWithCustomSource`: Identifier patterns
- Type guards: `isRecordWithIsbn13()`, `isRecordWithCustomSource()`, `isLegacyRecordWithSource()`

#### Storage Layer (Sklad)

Custom IndexedDB wrapper in `src/utils/sklad/` provides type-safe database operations:

- `Sklad` class: Main interface implementing `Connection`
- Operations: `upsertIntoOneStore()`, `insertIntoOneStore()`, `getOneStore()`, `deleteFromStore()`, `clearStore()`
- Database name: `bookreviews`
- Object stores: `data` (books & reviews), `metadata` (deviceId)

The `StorageService` class (in `src/services/storage.ts`) wraps Sklad and provides business logic:
- `addReview()`, `toggleBookRead()`, `toggleBookReadLater()`
- `getBookAndReviewsForRecord()`, `getMigratedBooks()`, `getReadLaterBooks()`

#### IndexedDB Migrations

**CRITICAL**: IndexedDB migrations in `src/services/database.ts` run only ONCE per user. Never modify existing migrations.

**Rules:**
- **NEVER remove or modify code in existing migrations** — they've already run for existing users
- **ALWAYS create new migrations** to change schema (add/remove indexes, modify stores, etc.)
- To remove an index: add a new migration with `dataStore.deleteIndex("indexName")`
- To add an index: add a new migration with `dataStore.createIndex(...)`
- Keep old migration code intact even if it creates something you later delete

**Example of correct approach:**
```ts
// Migration 1 - creates index (NEVER MODIFY THIS)
dataStore.createIndex("oldIndex", ["field"]);

// Migration 4 - removes unused index (NEW MIGRATION)
dataStore.deleteIndex("oldIndex");
```

### API Services

Frontend API services in `src/services/api/`:
- `search-isbn.ts`: Multi-source ISBN search (OpenLibrary, Google Books, Goodreads)
- `search-query.ts`: Text search across book sources
- `search-custom-source.ts`: Lookup by custom source identifier
- `openlibrary.ts`, `googlebooks.ts`, `goodreads.ts`: Provider-specific APIs

Cloudflare Functions in `functions/`:
- `api/goodreads/search.ts`: Server-side Goodreads GraphQL proxy
- `api/sync.ts`: WebRTC signaling for device sync
- `proxy-mxpnl/`, `proxy-sntr/`: Analytics proxies

### WebRTC Sync

Device-to-device sync using WebRTC data channels:
- `src/utils/sync.ts`: Core sync protocol with versioning and conflict resolution
- `src/services/sync/`: Connection management, signaling, and data transfer
- Pairing code-based discovery via Cloudflare Functions signaling server
- Supports full sync and partial updates

### Runtime Validation

Uses Typia for type-safe runtime validation:
- Source: `src/utils/runtime-validators/runtime-validators.ts`
- Generated: `src/utils/runtime-validators-compiled/runtime-validators.ts`
- Run `npm run typia:generate` after modifying validators

### Routing

React Router v7 with lazy-loaded routes:
- Main pages: `/`, `/reviews`, `/read-later`, `/settings`
- Book details: `/isbn13/{isbn13}` or `/alt/{customSource}`
- Sync: `/import/device`, Import: `/import/goodreads`, `/import/storygraph`, `/import/backup`

---

## Build & Deployment

The build process:

1. `build:prepare`: Clean `dist/` and `dist-functions/`
2. `build:frontend`: Vite bundles React app to `dist/`
3. `build:functions`: Wrangler compiles functions to `dist-functions/`

Source maps are removed before deployment. Sentry plugin auto-uploads source maps during build.

The `build` command is CI-only (enforced by script check).

### Deployment

The app is deployed to [Cloudflare Pages](https://pages.cloudflare.com/) with serverless functions.

```bash
npm run deploy      # Production
npm run preview     # Preview build
```

---

## Key Files & Directories

- `src/components/`: UI components, predominantly using Catalyst UI patterns
- `src/services/storage.ts`: Main service for interacting with the data layer
- `src/services/database.ts`: IndexedDB schema and migration definitions
- `src/utils/sklad/`: Custom IndexedDB wrapper
- `src/utils/sync.ts`: Core WebRTC sync protocol
- `functions/api/`: Cloudflare Pages Functions for sync and external API proxies
- `vibe/`: Design documents and implementation plans ("vibes") for project features
- `wrangler.toml`: Cloudflare Pages and KV configuration
- `vite.config.ts`: Vite build, PWA, and Sentry configuration

---

## Important Constraints

- Build URLs using `URL`/`URLSearchParams` APIs only
- Never use `git` interactive flags (`-i`)
- Don't add functionality beyond what's requested
- Trust framework guarantees; only validate at system boundaries
- Never use barrel files or default exports

---

## Documentation

- **[vibe/](./vibe/)** — Design documents and implementation plans for features

## License

See LICENSE file for details.
