import { track as mixpanelTrack } from "../../utils/mixpanel";
import { captureException } from "../../utils/sentry";
import { type StorageService } from "../storage";
import { type SyncConnectionState, STUN_SERVERS, getErrorMessage } from "./shared";

export class HostSyncService {
  private pc: RTCPeerConnection | null = null;
  private dc: RTCDataChannel | null = null;
  private signalTimeout: number | null = null;
  private onStateChange: (state: SyncConnectionState, error?: string) => void;
  private storage: StorageService;

  constructor(
    storage: StorageService,
    onStateChange: (state: SyncConnectionState, error?: string) => void
  ) {
    this.storage = storage;
    this.onStateChange = onStateChange;
  }

  /**
   * Start the sync process as a host (sender)
   */
  async start(pairingCode: string): Promise<void> {
    try {
      mixpanelTrack("SyncHostStarted");
      this.onStateChange("gathering");
      this.pc = new RTCPeerConnection(STUN_SERVERS);

      if (!this.pc) {
        throw new Error("Unexpected state: RTCPeerConnection is null");
      }

      // Create data channel
      this.dc = this.pc.createDataChannel("database-sync", { ordered: true });
      this.setupDataChannel(this.dc);

      // Create Offer
      const offer = await this.pc.createOffer();
      await this.pc.setLocalDescription(offer);

      // Wait for ICE gathering to complete (Vanilla ICE)
      await new Promise<void>((resolve, reject) => {
        if (!this.pc) {
          throw new Error("Unexpected state: RTCPeerConnection is null");
        }

        if (this.pc.iceGatheringState === "complete") {
          resolve();
        } else {
          const checkState = () => {
            if (!this.pc) {
              reject(new Error("Unexpected state: RTCPeerConnection is null"));
              return;
            }
            if (this.pc.iceGatheringState === "complete") {
              this.pc.removeEventListener("icegatheringstatechange", checkState);
              resolve();
            }
          };
          this.pc.addEventListener("icegatheringstatechange", checkState);
        }
      });

      if (!this.pc) {
        throw new Error("Unexpected state: RTCPeerConnection is null");
      }

      // Post Offer to Signaling API
      const offerUrl = new URL("/api/sync", window.location.origin);
      offerUrl.search = new URLSearchParams({ id: pairingCode, type: "offer" }).toString();
      const response = await fetch(offerUrl, {
        method: "POST",
        body: JSON.stringify(this.pc.localDescription),
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        const errorMessage = await getErrorMessage(response, "Connection failed");
        this.onStateChange("failed", errorMessage);
        return;
      }

      this.onStateChange("connecting");

      // Poll for Answer
      mixpanelTrack("SyncHostPollingStarted");
      this.startPolling(pairingCode);
    } catch (err) {
      captureException(err);
      mixpanelTrack("SyncHostFailed", { reason: "start_error" });
      this.onStateChange("failed", err instanceof Error ? err.message : String(err));
    }
  }

  private setupDataChannel(dataChannel: RTCDataChannel) {
    dataChannel.onopen = async () => {
      mixpanelTrack("SyncHostConnected");
      this.onStateChange("connected");
      this.onStateChange("transferring");
      try {
        const exportResult = await this.storage.exportAllData();
        if (!this.dc) {
          throw new Error("Unexpected state: RTCDataChannel is null");
        }
        dataChannel.send(JSON.stringify(exportResult));
        mixpanelTrack("SyncHostCompleted");
        this.onStateChange("completed");
      } catch (err) {
        captureException(err);
        mixpanelTrack("SyncHostFailed", { reason: "transfer_error" });
        this.onStateChange("failed", "Data transfer failed.");
      }
    };

    dataChannel.onclose = () => {
      if (!this.pc) {
        this.onStateChange("failed", "Connection closed unexpectedly.");
        return;
      }
      if (this.pc.connectionState !== "closed") {
        this.onStateChange("failed", "Connection lost.");
      }
    };
  }

  private startPolling(pairingCode: string) {
    const startTime = Date.now();
    const interval = setInterval(async () => {
      // Timeout after 5 minutes (matching KV TTL)
      if (Date.now() - startTime > 300000) {
        clearInterval(interval);
        mixpanelTrack("SyncHostTimeout");
        this.onStateChange("timeout");
        return;
      }

      try {
        const pollUrl = new URL("/api/sync", window.location.origin);
        pollUrl.search = new URLSearchParams({ id: pairingCode, type: "answer" }).toString();
        const response = await fetch(pollUrl);
        if (response.ok) {
          clearInterval(interval);
          const sdp = await response.json();
          if (!this.pc) {
            throw new Error("Unexpected state: RTCPeerConnection is null");
          }
          await this.pc.setRemoteDescription(new RTCSessionDescription(sdp));
        } else if (response.status !== 404) {
          // If it's not a 404, it might be a real error (e.g. invalid code)
          clearInterval(interval);
          const errorMessage = await getErrorMessage(response, "Connection failed");
          this.onStateChange("failed", errorMessage);
          this.cleanup();
        }
      } catch (err) {
        // We catch errors to avoid crashing the interval.
        // Fatal errors (like setRemoteDescription failing) should stop polling.
        if (
          err instanceof DOMException ||
          (err instanceof Error && err.name === "InvalidStateError")
        ) {
          clearInterval(interval);
          this.onStateChange("failed", `Negotiation failed: ${err.message}`);
          this.cleanup();
        }
        captureException(err);
      }
    }, 5000);

    this.signalTimeout = interval as unknown as number;
  }

  cleanup() {
    if (this.signalTimeout) {
      clearInterval(this.signalTimeout);
    }
    if (this.dc) {
      this.dc.close();
    }
    if (this.pc) {
      this.pc.close();
    }
  }
}
