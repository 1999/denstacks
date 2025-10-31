# Implementation Plan: Book Cover Caching & Performance

This document outlines the phased implementation of the book cover caching strategy, moving from network-dependent image loading to an offline-first, zero-flicker experience using Blobs in IndexedDB and CBOR for binary-safe backups.

## 1. Overview

The goal is to eliminate cover image flicker, handle redirect chains, and ensure covers are available offline. We will move away from simple URL-based `<img>` tags for library books and instead store the actual image data (Blobs) locally.

**Scope**: Strictly books in "My Books" and "Read Later".

## 2. Phase 1: Binary Foundation & Storage Update

Goal: Prepare the database and export system for binary data and transition to CBOR.

- [ ] **Add `cbor-x` Dependency**: Install `cbor-x` to handle binary-aware serialization.
- [ ] **Database Schema Update**:
  - Add a new `covers` object store to IndexedDB (likely in `src/services/storage.ts`).
  - Key: `isbn13` (primary) or `customSource` (fallback).
  - Value: `Blob` (raw image data).
- [ ] **Binary-Safe Backups (CBOR Only)**:
  - Update `export-handler.ts` to use CBOR encoding instead of `JSON.stringify`.
  - Change file extension to `.dens`.
  - **Note**: Support for legacy `.json` backups is **completely dropped**.
- [ ] **Service Layer Update**:
  - Add `saveCover(key, blob)` and `getCover(key)` methods to the storage service.

## 3. Phase 2: Reliable Proxy & On-Demand Fetcher

Goal: Ensure we can reliably fetch and store high-quality images.

- [ ] **Cloudflare Proxy Function (Google Books Only)**:
  - Implement `functions/api/proxy-image.ts`.
  - Logic: Use the proxy **exclusively** for Google Books URLs. Other providers (like Open Library) must be fetched directly.
  - Proxy should follow redirects and return the final image binary.
- [ ] **On-Demand Cover Fetcher (High Quality)**:
  - Create a utility triggered by the `BookCover` component when an image is requested but not in the `covers` store.
  - Fetch the **highest quality** version available.
  - **Failure Logic**: If the high-quality fetch fails, do not fall back to low quality; leave it for a later retry attempt.

## 4. Phase 3: UI Integration & UX Polish

Goal: Smooth visuals and zero-flicker loading.

- [ ] **`BookCover.tsx` Refactor**:
  - First check: Attempt to load from `covers` store using `isbn13` or `customSource`.
  - If found: Use `URL.createObjectURL(blob)` for instant display.
  - If not found: Load from network URL and **trigger the cache download** once the image is successfully retrieved.
- [ ] **Smooth Transitions**:
  - Implement a CSS fade-in (opacity 0 -> 1) once the blob URL is ready.
  - Ensure skeleton loaders match the `aspect-ratio` of standard covers to avoid layout shift.
- [ ] **Storage Strategy**:
  - No eviction policy; library covers are stored permanently for offline access.
