# Scan barcode

## Overview

Add a UI element allowing to scan ISBN/ISBN13 barcode.
When scanned, navigate to `/isbn13/<isbn13>` URL.

## Technical constraints

Not all browsers support [Barcode Detection API](https://developer.mozilla.org/en-US/docs/Web/API/Barcode_Detection_API).
However, there's a solid [WASM polyfill](https://github.com/undecaf/barcode-detector-polyfill) that should make it possible to use Barcode Detection API everywhere.

- Only use the WASM polyfill when native Barcode Detection API is **not** available.
- Lazy-load the polyfill (and the scanner component) so the WASM bundle is only fetched when the user first clicks the scan button.

## Design

- **Navbar placement**: Barcode scan icon is placed to the **left of the burger menu** button on mobile, always visible. On desktop, it is placed in the navbar next to the search input.
- **Icon**: Use `QrCodeIcon` from `@heroicons/react/24/outline`.
- **Scanner UI**: Opens as a **fullscreen overlay** with the camera feed and a close button.
- **Camera**: Always use the **back (environment)** camera.
- **Auto-navigation**: Navigate to `/isbn13/<isbn13>` **immediately** upon successful detection — no confirmation step.

## Validation

Use the existing `extractIsbn13FromArray()` function from `src/utils/isbn.ts` to validate and normalise the scanned value. Wrap each detected raw value in a single-element array: `extractIsbn13FromArray([rawValue])`. If the scanned value doesn't yield a valid ISBN-13 (including ISBN-10 → ISBN-13 conversion), show a brief error message and continue scanning.

## Error handling

- **Camera permission denied**: Show a simple `alert()`.
- **No valid ISBN detected**: Keep scanning (don't navigate). Optionally show a transient "Invalid barcode" message inside the overlay.

## Implementation plan

### 1. Install the polyfill

```
npm install barcode-detector-polyfill
```

(The package is [`barcode-detector-polyfill`](https://github.com/undecaf/barcode-detector-polyfill).)

### 2. Create `src/components/BarcodeScanner.tsx`

A fullscreen overlay component that:

- Requests camera access (`{ video: { facingMode: "environment" } }`).
- If permission denied → `alert("Camera access is required to scan barcodes.")` and close overlay.
- Uses native `BarcodeDetector` if available, otherwise lazy-imports `barcode-detector-polyfill`.
- Restricts detection to `ean_13` format only.
- Detects barcodes on a **throttled interval** (~500ms) to conserve battery.
- On detection, wraps raw value in single-element array and passes through `extractIsbn13FromArray([rawValue])`.
- If valid ISBN-13 returned → call `navigate(`/isbn13/${isbn13}`)` and close overlay.
- Provides a close/X button (using `XMarkIcon` from heroicons) in the **top-right corner**.
- **Plain camera view** — no scanning guide or viewfinder rectangle overlay.
- Follows the existing `library-brown` / `library-cream` colour palette.
- The `/isbn13/:isbn13` route already exists — no router changes needed.
- `@heroicons/react` is already installed — no new icon dependencies needed.

### 3. Create `src/components/BarcodeScanButton.tsx`

A simple icon button that:

- Renders `QrCodeIcon` from `@heroicons/react/24/outline`.
- On click, lazy-loads and opens `<BarcodeScanner />` as a fullscreen overlay.
- The scanner component itself is `React.lazy()` imported so the WASM polyfill bundle is never loaded until needed.

### 4. Update `src/components/Navbar.tsx`

- Import `BarcodeScanButton`.
- **Mobile**: Place `<BarcodeScanButton />` to the left of the existing `<Disclosure.Button>` (burger menu), inside the `lg:hidden` container.
- **Desktop**: Do not display the barcode scanner button on desktop as it's primarily a mobile feature.
