# Enforce dbVersion on Import and WebRTC Sync

## Goal

When a backup file is imported or data arrives over WebRTC sync, reject it if the `dbVersion`
field in the payload doesn't match the current database version.

---

## Background

Every exported `DatabaseSnapshot` includes a `dbVersion` field (the IndexedDB schema version,
currently `4`). Right now, this field is validated to exist and be a number, but its value is
never compared to the version the receiving device is actually running. This means data from an
incompatible schema can silently be imported.

Both the backup import flow and the WebRTC sync flow go through the same central handler
(`handler-import.ts`) via `SameFormatService`. This gives us one place to add the enforcement.

---

## Approach

### 1. Expose the current DB version from `StorageService`

`StorageService` already calls `this.db.getDatabaseVersion()` internally in `exportAllData()`.
Add a public method so `handler-import.ts` can read it:

```ts
// src/services/storage.ts
getDbVersion(): number {
  return this.db.getDatabaseVersion();
}
```

### 2. Thread `currentDbVersion` through constructors

`SameFormatService` receives the expected version at construction time and checks it inside
`parse()`. The check lives in the same class that understands the snapshot format — no
changes to `ExternalBooksService`, `handler-import.ts`, or any other service.

```ts
// src/pages/Import/same-format-service.ts
export abstract class SameFormatService implements ExternalBooksService<BackupRow> {
  constructor(private readonly currentDbVersion: number) {}

  async parse(text: string): Promise<{ data: BackupRow[]; errors: Pick<Error, "message">[] }> {
    const json = JSON.parse(text);

    if (!isValidDatabaseSnapshot(json)) {
      return { data: [], errors: [{ message: "Invalid file format" }] };
    }

    if (json.dbVersion !== this.currentDbVersion) {
      return {
        data: [],
        errors: [
          {
            message: `Incompatible database version: this file was exported with schema version ${json.dbVersion}, but this device is on version ${this.currentDbVersion}. Please make sure both devices are running the same version of the app.`,
          },
        ],
      };
    }

    // ... rest unchanged
  }
}
```

Both subclasses pass it to `super()`:

```ts
// src/pages/Import/backup.ts
export class BackupService extends SameFormatService {
  constructor(currentDbVersion: number) {
    super(currentDbVersion);
  }
  // ... getInput() unchanged
}

// src/pages/Import/webrtc-sync.ts
export class WebRTCSyncService extends SameFormatService {
  constructor(data: string, currentDbVersion: number) {
    super(currentDbVersion);
    this.peerConnectionData = data;
  }
  // ... getInput() unchanged
}
```

### 3. Pass `storage.getDbVersion()` at each instantiation site

**`SyncPage.tsx`** already has `storage` in scope — trivial change:

```ts
const deviceService = new WebRTCSyncService(data, storage.getDbVersion());
```

**`ImportPage.tsx`** is the complication: `localBackupProps` is currently a module-level
constant, constructed before `storage` is available. The `backup` case needs to move
inside the component where `storage` can be read from context:

```tsx
export const ImportPage: React.FC<ImportPageProps> = ({ source }) => {
  const storage = useStorage(); // same hook used elsewhere in the app

  if (source === "backup") {
    const backupProps: ImportFromSourceProps<BackupRow> = {
      ...localBackupProps,
      externalService: new BackupService(storage.getDbVersion()),
    };
    return <ImportFromSource {...backupProps} />;
  }

  // goodreads / storygraph cases unchanged (module-level props still fine)
  ...
};
```

`goodReadsProps` and `storygraphProps` remain module-level constants since those services
don't touch `dbVersion`.

---

## Files Changed

| File                                      | Change                                                                                                    |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `src/services/storage.ts`                 | Add `getDbVersion(): number`                                                                              |
| `src/pages/Import/same-format-service.ts` | Add `currentDbVersion` constructor param; check in `parse()`, return error on mismatch                    |
| `src/pages/Import/backup.ts`              | Add `currentDbVersion` constructor param, pass to `super()`                                               |
| `src/pages/Import/webrtc-sync.ts`         | Add `currentDbVersion` constructor param, pass to `super()`                                               |
| `src/pages/Import/ImportPage.tsx`         | Move `backup` case inside component to access `storage`; pass `storage.getDbVersion()` to `BackupService` |
| `src/pages/Sync/SyncPage.tsx`             | Pass `storage.getDbVersion()` to `WebRTCSyncService` constructor                                          |

---

## What Is NOT Changed

- `ExternalBooksService` interface — untouched; Goodreads and Storygraph implementations need no changes
- `handler-import.ts` — untouched
- The WebRTC host/receiver services — untouched; the check is in `SameFormatService.parse()`
- Runtime validators — `DatabaseSnapshot` already requires `dbVersion: number`; no schema change needed
- Migrations — no DB schema change

---

## Error Behavior

Both backup import and WebRTC sync are hard-blocked on mismatch (exact equality required).
The user sees an error flag with a descriptive message and the import is not applied.
