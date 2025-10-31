# WebRTC Device Sync via Cloudflare KV

## Goal

Enable users to transfer their entire library and reviews between devices (e.g., Desktop to Mobile PWA, Desktop to another desktop) using a direct Peer-to-Peer (WebRTC) connection. The connection is bootstrapped using Cloudflare KV as a temporary signaling channel.

## Architecture

1.  **Signaling (Handshake)**:
    - **Mechanism**: Devices exchange connection metadata (SDP Offer/Answer) via a Cloudflare Worker/Function API.
    - **Storage**: Cloudflare KV acts as a "Dead Drop" or mailbox.
    - **Privacy**: Entries are ephemeral (TTL ~60s) and only contain connection info (IPs, encryption keys), not user data.
2.  **Data Transfer**:
    - **Mechanism**: WebRTC Data Channel.
    - **Path**: Direct Peer-to-Peer.
      - **Same WiFi**: Local network (High speed, keeps data local).
      - **Different Networks**: Direct P2P via Internet (End-to-End Encrypted) using STUN/TURN.
    - **Privacy**: Bulk data (books, reviews) **never** touches Cloudflare servers.

## Implementation Steps

### 1. Configuration (done)

**Create KV Namespace (done)**:
Run `npx wrangler kv namespace create cross_device_sync`. This will output an ID.

**Update `wrangler.toml` (done)**:
Add the KV binding using the ID from the previous step.

```toml
# wrangler.toml
[[kv_namespaces]]
binding = "cross_device_sync"
id = "<your-kv-namespace-id>"
```

**Update `package.json`**:
Add a script to run the app with Cloudflare bindings locally.

```json
"scripts": {
  "dev:cloudflare": "wrangler pages dev -- vite"
}
```

### 2. Backend (Signaling API)

**File**: `functions/api/sync.ts`
Implement a simple API to store and retrieve offers/answers.

- `POST /api/sync?id=<pairing-code>&type=offer`: Store SDP Offer (TTL 60s).
- `GET /api/sync?id=<pairing-code>&type=offer`: Retrieve Offer.
- `POST /api/sync?id=<pairing-code>&type=answer`: Store SDP Answer (TTL 60s).
- `GET /api/sync?id=<pairing-code>&type=answer`: Retrieve Answer.

**Note**: Use the 6-digit Pairing Code as the primary identifier and key in Cloudflare KV.

### 3. Frontend Service

**File**: `src/services/cloudsync.ts`
Manage the WebRTC lifecycle:

1.  Generate **Pairing Code** (6-digit number).
2.  Create WebRTC Peer Connection.
3.  Poll API for remote description (Offer/Answer).
4.  Establish Data Channel.
5.  **Connection Strategy**:
    - **ICE Candidates**: Use "Vanilla ICE" (Wait for `iceGatheringState === 'complete'`) before sending the Offer.
    - **STUN Servers**: Use Cloudflare's public STUN `stun:stun.cloudflare.com:3478`.
      - _Note_: Provides better alignment with our Cloudflare infrastructure.
    - **UI State**: Show "Gathering connection info..." (approx. 2-5s) while ICE gathering completes before showing the QR code or pairing code.
    - **Edge Cases**:
      - **Signaling Timeout**: If no answer is received within 60s (KV TTL), the Host should show a "Timed out" message and allow retry (generating a new code).
      - **Connection Failure**: If WebRTC `connectionState` becomes `failed`, show an error and offer to restart.
6.  **Data Merge Strategy**:
    - **Service**: Implement `SyncService` which extends `SameFormatService`.
      - `getInput()`: Returns the JSON-serialized library received via the WebRTC data channel.
    - **Data Size**: Expect up to a few megabytes of text data. Since we don't store blobs (covers are URLs), no chunking is required for WebRTC messages.
    - **UI**: We will use `MigrationProgress` component to display migration progress and the import handler logic from `src/pages/Import/handle-import.ts`. We could use `ImportFromSource` component but it's a real page, and our `SyncPage` component will be a simplified version of it.

### 4. User Interface

**File**: `src/pages/SyncPage.tsx`
A unified interface for "Host" and "Join":

- **Mode A (Host)**:
  - Generates a **Pairing Code** (e.g., `123456`).
  - Displays:
    - **QR Code** (for mobile scanning).
    - **Pairing Code** (large text for manual entry).
    - **"Copy Link"** button (for sharing via messaging/clipboard).
  - Waits for Receiver to connect.
- **Mode B (Receiver)**:
  - Options to connect:
    - **Scan QR Code** (Mobile).
    - **Enter Code**: Input field for the 6-digit Pairing Code.
    - **Open Link**: Handling the `?code=...` URL param automatically starts the handshake.
  - Connects to signaling API using the Pairing Code.
  - Initiates handshake.

### 5. Onboarding / Empty State (Home Page)

**File**: `src/pages/Home.tsx`
Address the "cold start" problem for new users (e.g., just installed PWA):

- **Check**: Is the library truly empty?
  - Logic: `(await storage.getReadBooks(1, 0)).length === 0` AND
    `(await storage.getReadLaterBooks(1, 0)).length === 0` AND
    `(await storage.getAllReviews(1, 0)).length === 0`.
- **If Empty**:
  - Instead of just a search bar, show a **Welcome Hero** component.
  - **Proposed Actions**:
    1.  **"Import from another device"** (Primary) -> Navigates to `/import/device` (pre-selected as Receiver).
    - Make sure this page is loaded asynchronously to avoid bundle size increase
    2.  **"Import from Goodreads/Storygraph"** (Secondary) -> Navigates to Import options.
    3.  **"Start fresh"** -> Focuses search input.
- **Goal**: Make the PWA installation feel like a continuation of the desktop session.

### Dependencies

- `qrcode.react`: For generating the Host QR code.
- `@yudiel/react-qr-scanner`: For scanning the QR code on mobile.
  - _Note_: This library automatically uses the native `BarcodeDetector` API where supported (Chrome Android, etc.) for performance, and provided a fallback for others (iOS Safari). No custom feature detection needed.

## Workflow

1.  **User A (Host)** opens Sync Page.
2.  App gathers ICE candidates, then generates Pairing Code `123-456` and shows QR Code & text code.
3.  **User B (Receiver)**:
    - **Scans QR Code** (Mobile), OR
    - **Types "123-456"** (Desktop/Same Device), OR
    - **Opens shared link**.
4.  **Receiver** gets Pairing Code, fetches Offer from Cloudflare.
5.  **Receiver** generates Answer, posts to Cloudflare.
6.  **Host** detects Answer, accepts it.
7.  **Direct P2P Connection** opens.
8.  **Host** serializes database -> Sends to Receiver.
9.  **Receiver** imports data -> Success.

## Security & Reliability

1.  **E2E Encryption**: WebRTC DTLS ensures that the data is encrypted between peers. The signaling channel (KV) only sees the public SDP info.
2.  **Short-lived Codes**: The 6-digit code is only valid for 60 seconds. Since it's only used for signaling (IP/Port exchange), the window for any "code guessing" attempt is extremely small.
3.  **No Server Persistence**: User library data is never stored on any server. If the connection fails, no partial user data remains anywhere except the devices themselves.
4.  **Browser Compatibility**: WebRTC is well-supported in all modern browsers (Chrome, Safari, Firefox, Edge).
