import { SameFormatService } from "./same-format-service";

/**
 * WebRTCSyncService implements ExternalBooksService to bridge the P2P received
 * data with the existing import/merge infrastructure.
 */
export class WebRTCSyncService extends SameFormatService {
  private readonly peerConnectionData: string;

  constructor(data: string, currentDbVersion: number) {
    super(currentDbVersion);
    this.peerConnectionData = data;
  }

  // In this context, data is already received via WebRTC
  async getInput(): Promise<string> {
    return this.peerConnectionData;
  }
}
