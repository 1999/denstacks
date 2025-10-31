# Implementation Plan: Book Cover View & UI Switch

## Overview

The goal is to provide a "Grid View" as an alternative to the current "List View" for the "My Books" and "Read Later" pages. This will help users browse their library by book covers, making it more visual and easier to recognize books at a glance.

## 1. Data & Components

- **`BookCover` Component**: A new component to display the book cover image in a consistent format.
  - Props: `coverUrl?: string`, `title: string`, `authors: string[]`, `fallbackColor: 'sage' | 'burgundy' | 'brown'`.
  - Feature: Consistent aspect ratio (e.g., 2:3) for all covers.
  - Fallback: Styled card with brand colors (Sage, Burgundy, Brown) and the book title if no cover URL is provided.
- **`BookGridItem` Component**: A card-based component for the grid view.
  - Displays: Full cover, Title (truncated), Authors.
  - Interaction: Links to the book details page.
  - Hover: Minimal "lift" or shadow effect.
- **`ViewToggle` Component**: A button group with dedicated icons for switching between List and Grid modes.
  - Icons: List icon and Grid icon.
  - Visual feedback for the active mode.

## 2. Storage & State Management

- **`StorageService` Update**:
  - Add `getMetadataRecord(key: string): Promise<string | null>` to retrieve user preferences from the `metadata` object store.
  - Use `preferredListUI` as the key with values `'grid'` or `'list'`.
- **State in Pages**:
  - Load initial `viewMode` from `storage.getMetadataRecord('preferredListUI')` on mount.
  - Fallback to `'list'` if no preference is saved.
  - Save changes via `storage.updateMetadataRecord('preferredListUI', newMode)`.

## 3. Page Updates

Modify `src/pages/MyBooksPage.tsx` and `src/pages/ReadLaterPage.tsx`:

- **Layout Refactoring**:
  - Update the heading container to `flex justify-between items-center`.
  - Place the `ViewToggle` on the right side of the heading.
  - **Conditional Display**: Only show the switch if the book list is not empty.
  - Conditionally render either the existing list layout or the new grid layout based on `viewMode`.
- **Read Later Specifics**: The "Reason" field will be excluded from the Grid View for now to keep the layout clean.

## 4. Styling (Grid View)

- Use a responsive CSS grid via Tailwind:
  - Mobile: `grid-cols-2`
  - Tablet: `grid-cols-3` or `grid-cols-4`
  - Desktop: `grid-cols-5` or `grid-cols-6`
- Consistent sizing for covers to ensure a uniform "library shelf" feel.

## 5. Proposed File Changes

- `src/services/storage.ts` (Modify: add `getMetadataRecord`)
- `src/components/BookCover.tsx` (New)
- `src/components/ViewToggle.tsx` (New)
- `src/pages/MyBooksPage.tsx` (Modify)
- `src/pages/ReadLaterPage.tsx` (Modify)
