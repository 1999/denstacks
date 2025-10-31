import { track as mixpanelTrack } from "../../utils/mixpanel";
import { captureException } from "../../utils/sentry";
import { type SyncConnectionState, STUN_SERVERS, getErrorMessage } from "./shared";

export class ReceiverSyncService {
  private pc: RTCPeerConnection | null = null;
  private dc: RTCDataChannel | null = null;
  private onStateChange: (state: SyncConnectionState, error?: string) => void;
  private onDataReceived: (data: string) => void;

  constructor(
    onStateChange: (state: SyncConnectionState, error?: string) => void,
    onDataReceived: (data: string) => void
  ) {
    this.onStateChange = onStateChange;
    this.onDataReceived = onDataReceived;
  }

  /**
   * Start the sync process as a receiver
   */
  async start(pairingCode: string): Promise<void> {
    try {
      mixpanelTrack("SyncReceiverStarted");
      this.onStateChange("connecting");
      this.pc = new RTCPeerConnection(STUN_SERVERS);

      if (!this.pc) {
        throw new Error("Unexpected state: RTCPeerConnection is null");
      }

      // TODO support more than one data channel per connection
      this.pc.ondatachannel = (event) => {
        if (event.channel.label === "database-sync") {
          this.dc = event.channel;
          this.setupDataChannel(event.channel);
        }
      };

      // Fetch Offer from Signaling API
      const offerUrl = new URL("/api/sync", window.location.origin);
      offerUrl.search = new URLSearchParams({ id: pairingCode, type: "offer" }).toString();
      const response = await fetch(offerUrl);
      if (!response.ok) {
        throw new Error(await getErrorMessage(response, "Offer not found"));
      }

      const offer = await response.json();
      if (!this.pc) {
        throw new Error("Unexpected state: RTCPeerConnection is null");
      }
      await this.pc.setRemoteDescription(new RTCSessionDescription(offer));

      // Create Answer
      const answer = await this.pc.createAnswer();
      await this.pc.setLocalDescription(answer);

      // Wait for ICE gathering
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

      // Post Answer
      const answerUrl = new URL("/api/sync", window.location.origin);
      answerUrl.search = new URLSearchParams({ id: pairingCode, type: "answer" }).toString();
      const answerResponse = await fetch(answerUrl, {
        method: "POST",
        body: JSON.stringify(this.pc.localDescription),
        headers: { "Content-Type": "application/json" },
      });

      if (!answerResponse.ok) {
        throw new Error(await getErrorMessage(answerResponse, "Failed to send answer"));
      }

      this.onStateChange("connecting");
    } catch (err) {
      captureException(err);
      mixpanelTrack("SyncReceiverFailed", { reason: "start_error" });
      this.onStateChange("failed", err instanceof Error ? err.message : String(err));
    }
  }

  private setupDataChannel(dataChannel: RTCDataChannel) {
    dataChannel.onopen = () => {
      mixpanelTrack("SyncReceiverConnected");
      this.onStateChange("connected");
    };

    dataChannel.onmessage = (event: MessageEvent<string>) => {
      this.onStateChange("transferring");
      try {
        this.onDataReceived(event.data);
        mixpanelTrack("SyncReceiverCompleted");
        this.onStateChange("completed");
      } catch (err) {
        captureException(err);
        mixpanelTrack("SyncReceiverFailed", { reason: "transfer_error" });
        this.onStateChange("failed", "Data reception failed.");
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

  cleanup() {
    if (this.dc) {
      this.dc.close();
    }
    if (this.pc) {
      this.pc.close();
    }
  }
}
