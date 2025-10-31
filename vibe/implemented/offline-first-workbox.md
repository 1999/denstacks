# Offline-First with Workbox - Implementation Plan

## Overview

Add offline-first functionality to Den Stacks using **Workbox** (via `vite-plugin-pwa`), enabling the app to load HTML/JS/CSS from the file cache when available.

### Why Workbox?

- Industry standard (used by ~54% of mobile sites with service workers)
- Maintained by Google, actively developed
- Excellent Vite integration via `vite-plugin-pwa`
- Handles complex caching logic, updates, and lifecycle management

---

## Caching Strategy

Since the app uses **content-hashed filenames** (e.g., `index-fKovxuEj.js`), we'll use a hybrid approach:

| Resource Type                   | Strategy                   | Rationale                                                          |
| ------------------------------- | -------------------------- | ------------------------------------------------------------------ |
| `index.html`                    | **Stale While Revalidate** | Instant load from cache, updates in background for next visit      |
| SPA routes (`/about`, `/later`) | **Fallback to index.html** | All routes serve cached `index.html`; React Router handles routing |
| Hashed JS/CSS (`*.js`, `*.css`) | **Cache First**            | Immutable files; same hash = same content                          |
| Static assets (`/public/*`)     | **Cache First**            | Icons, manifest, fonts rarely change                               |
| Google Fonts                    | **Stale While Revalidate** | Fonts are stable but may update                                    |
| External API calls              | **Network Only**           | Book search, etc. should always be fresh                           |

---

## Implementation Steps

### 1. Install Dependencies

```bash
npm install -D vite-plugin-pwa workbox-window
```

- `vite-plugin-pwa` - Vite integration for PWA with Workbox
- `workbox-window` - Client-side helper for service worker registration & updates

---

### 2. Configure `vite-plugin-pwa` in `vite.config.ts`

Add the PWA plugin with the following configuration:

```typescript
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    // ... existing plugins (tailwindcss, react, sentryVitePlugin)
    VitePWA({
      registerType: "prompt", // Show update prompt to user
      includeAssets: [
        "favicon.ico",
        "favicon-16x16.png",
        "favicon-32x32.png",
        "apple-touch-icon.png",
        "android-chrome-192x192.png",
        "android-chrome-512x512.png",
      ],
      manifest: false, // Use existing manifest.json in /public
      workbox: {
        // Files to precache (app shell)
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],

        // SPA navigation fallback - serve index.html for all routes
        navigateFallback: "/index.html",
        navigateFallbackDenylist: [
          /^\/api\//, // Exclude API routes if you add any
          /^\/sitemap\.xml$/, // Exclude sitemap
        ],

        // Runtime caching rules
        runtimeCaching: [
          {
            // Google Fonts stylesheets
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "google-fonts-stylesheets",
            },
          },
          {
            // Google Fonts webfont files
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-webfonts",
              expiration: {
                maxEntries: 30,
                maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
              },
            },
          },
        ],

        // Clean up old caches
        cleanupOutdatedCaches: true,

        // Skip waiting on install (controlled by prompt)
        skipWaiting: false,
        clientsClaim: false,
      },
    }),
  ],
  // ... rest of config
});
```

---

### 3. Update `manifest.json` for PWA Compliance

The existing manifest is mostly complete. Add these missing fields for better PWA support:

```json
{
  "name": "Den Stacks",
  "short_name": "Den Stacks",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ebe3d0",
  "theme_color": "#ebe3d0",
  "description": "A private, local-first app to track your books and reviews.",
  "orientation": "portrait-primary",
  "scope": "/",
  "icons": [
    {
      "src": "/android-chrome-192x192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/android-chrome-512x512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ]
}
```

---

### 4. Register Service Worker in `main.tsx`

Add service worker registration with update handling:

```typescript
import { registerSW } from "virtual:pwa-register";
import { captureException } from "./utils/sentry";

// Register service worker with update callback
const updateSW = registerSW({
  onNeedRefresh() {
    // New content available - prompt user to refresh
    // We'll dispatch a custom event that the UI can listen to
    window.dispatchEvent(new CustomEvent("sw-update-available"));
  },
  onRegisterError(error) {
    captureException(error);
  },
});

// Export for use in UI components
export { updateSW };
```

---

### 5. Add Persistent Flag Support

Update the Flag system to support persistent notifications that don't auto-dismiss:

**File:** `src/contexts/FlagContext.tsx`

```typescript
export interface Flag {
  id: string;
  title: string;
  description?: string;
  type: FlagType;
  actions?: FlagAction[];
  persistent?: boolean; // ← New property
}

// Update addFlag to respect persistent flag:
const addFlag = useCallback(
  (flag: Omit<Flag, "id">) => {
    const id = crypto.randomUUID();
    const newFlag = { ...flag, id };

    setFlags((prev) => [...prev, newFlag]);

    // Only auto-dismiss non-persistent flags
    if (!flag.persistent) {
      setTimeout(() => {
        dismissFlag(id);
      }, 5000);
    }

    return id;
  },
  [dismissFlag]
);
```

**File:** `src/components/Flag/FlagGroup.tsx`

Update to preserve persistent flags on navigation:

```typescript
// Dismiss non-persistent flags on navigation
useEffect(() => {
  if (clearFlags) {
    // clearFlags now needs to be selective, or we filter here
    // Option: Update clearFlags to accept a filter, or just clear non-persistent
  }
}, [location.pathname, clearFlags]);
```

Alternative: Update `clearFlags` to only clear non-persistent flags:

```typescript
const clearFlags = useCallback(() => {
  setFlags((prev) => prev.filter((flag) => flag.persistent));
}, []);
```

---

### 6. Add TypeScript Types for Virtual Module

Create type definitions for the PWA virtual module:

**File:** `src/vite-env.d.ts` (add to existing file)

```typescript
/// <reference types="vite-plugin-pwa/client" />
```

---

### 7. Show Update Flag in App.tsx

Use the existing flag system to show update notifications:

**File:** `src/App.tsx`

```tsx
import { useFlag } from "./hooks/useFlag";
import { updateSW } from "./main";

function App() {
  const { addFlag, dismissFlag } = useFlag();

  useEffect(() => {
    const handleUpdate = () => {
      addFlag({
        type: "warning",
        title: "Update available",
        description: "A new version of Den Stacks is ready.",
        persistent: true, // Won't auto-dismiss
        actions: [
          {
            content: "Update now",
            onClick: (id) => {
              updateSW(true); // Triggers reload with new SW
              dismissFlag(id);
            },
          },
        ],
      });
    };

    window.addEventListener("sw-update-available", handleUpdate);
    return () => window.removeEventListener("sw-update-available", handleUpdate);
  }, [addFlag, dismissFlag]);

  return <>{/* ... existing app content */}</>;
}
```

---

## Testing Checklist

### Development Testing

- [ ] Run `npm run build` and `npm run preview` to test production build
- [ ] Check DevTools → Application → Service Workers
- [ ] Verify "Cache Storage" shows workbox caches

### Offline Testing

- [ ] Load app, then enable "Offline" in DevTools → Network
- [ ] Verify app loads from cache
- [ ] Verify cached pages work (navigation, local data)
- [ ] Verify network-dependent features fail gracefully (book search)

### Update Testing

- [ ] Deploy a new version
- [ ] Visit app → should see update prompt
- [ ] Click "Update now" → app should reload with new version

---

## Cache Management

### Automatic Cleanup

Workbox handles cache cleanup automatically:

- `cleanupOutdatedCaches: true` removes old precache versions
- Runtime caches have expiration rules

### Manual Cache Clearing (for debugging)

Users can clear caches via:

- Settings → Clear site data (browser)
- DevTools → Application → Storage → Clear site data

---

## Considerations & Edge Cases

### 1. IndexedDB Data

The app already uses IndexedDB for book data. Service worker caching is separate and won't affect this. Both work together for a complete offline experience.

### 2. API Calls

External API calls (Open Library, Google Books) should remain **Network Only**. The app should gracefully handle network failures for these.

### 3. Navigation

Since this is a SPA with client-side routing, all navigation requests should be handled by serving `index.html` from cache (Workbox does this automatically with `navigateFallback`).

### 4. Development Mode

The service worker only runs in production builds. During development (`npm run dev`), no caching occurs.

---

## Files to Create/Modify

| File                                | Action                            |
| ----------------------------------- | --------------------------------- |
| `package.json`                      | Add dependencies                  |
| `vite.config.ts`                    | Add VitePWA plugin                |
| `public/manifest.json`              | Add missing PWA fields            |
| `src/main.tsx`                      | Register service worker           |
| `src/vite-env.d.ts`                 | Add PWA type reference            |
| `src/contexts/FlagContext.tsx`      | Add `persistent` property to Flag |
| `src/components/Flag/FlagGroup.tsx` | Preserve persistent flags on nav  |
| `src/hooks/useOnlineStatus.ts`      | Create hook (optional)            |
| `src/App.tsx`                       | Add update flag listener          |

---

## Estimated Effort

| Task                            | Time        |
| ------------------------------- | ----------- |
| Install & configure plugin      | 15 min      |
| Update manifest                 | 5 min       |
| Add persistent flag support     | 10 min      |
| Wire up in main.tsx and App.tsx | 10 min      |
| Testing & debugging             | 30 min      |
| **Total**                       | **~1 hour** |

---

## Future Enhancements

1. **Background Sync** - Queue failed requests and retry when online
2. **Periodic Sync** - Refresh cache in background (requires browser support)
3. **Push Notifications** - Notify users of updates (requires backend)
4. **Install Prompt** - Custom "Add to Home Screen" prompt
