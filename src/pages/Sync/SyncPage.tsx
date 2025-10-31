import React, { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { SEO } from "../../components/SEO";
import { BackToPage } from "../../components/BackToPage";
import { useStorage } from "../../contexts/StorageContext";
import { handleImport } from "../Import/handler-import";
import { useFlag } from "../../hooks/useFlag";
import type { ImportingStatus } from "../Import/types";
import { WebRTCSyncService } from "../Import/webrtc-sync";
import { HostSyncService } from "../../services/sync/host";
import { ReceiverSyncService } from "../../services/sync/receiver";
import type { SyncConnectionState } from "../../services/sync/shared";
import { track as mixpanelTrack } from "../../utils/mixpanel";
import { captureException } from "../../utils/sentry";
import { ensureBarcodeDetector } from "../../utils/scanner";

import { SyncProgressView } from "./SyncProgressView";
import { SyncModeSelectView } from "./SyncModeSelectView";
import { SyncReceiverView } from "./SyncReceiverView";
import { PageLayout } from "../../components/PageLayout";
import { SyncHost } from "./SyncHost";

type Mode = "select" | "host" | "receiver";

export const SyncPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { storage, deviceId } = useStorage();
  const { addFlag } = useFlag();

  const initialData = useMemo(() => {
    const code = searchParams.get("code");
    if (code && code.length === 6) {
      return { mode: "receiver" as Mode, code };
    }
    return { mode: "select" as Mode, code: "" };
  }, [searchParams]);

  const [mode, setMode] = useState<Mode>(initialData.mode);
  const [pairingCode, setPairingCode] = useState<string | null>(null);
  const [syncState, setSyncState] = useState<SyncConnectionState>("idle");
  const [syncError, setSyncError] = useState<string | undefined>();
  const [manualCode, setManualCode] = useState(initialData.code);
  const [showScanner, setShowScanner] = useState(false);

  // Import state
  const [isImporting, setIsImporting] = useState(false);
  const [importingStatus, setImportingStatus] = useState<ImportingStatus | null>(null);

  const [isLibraryEmpty, setIsLibraryEmpty] = useState<boolean | null>(null);

  const hostServiceRef = useRef<HostSyncService | null>(null);
  const receiverServiceRef = useRef<ReceiverSyncService | null>(null);

  const handleDataReceived = useCallback(
    async (data: string) => {
      const deviceService = new WebRTCSyncService(data, storage.getDbVersion());

      await handleImport({
        storage,
        deviceId,
        setIsImporting,
        setImportingStatus,
        addFlag,
        events: {
          start: "DeviceSyncStarted",
          success: "DeviceSyncSuccess",
          fail: "DeviceSyncFail",
        },
        externalService: deviceService,
      });
    },
    [storage, deviceId, addFlag]
  );

  useEffect(() => {
    hostServiceRef.current = new HostSyncService(storage, (state, err) => {
      setSyncState(state);
      if (err) setSyncError(err);
    });
    receiverServiceRef.current = new ReceiverSyncService((state, err) => {
      setSyncState(state);
      if (err) setSyncError(err);
    }, handleDataReceived);

    return () => {
      hostServiceRef.current?.cleanup();
      receiverServiceRef.current?.cleanup();
    };
  }, [handleDataReceived, storage]);

  useEffect(() => {
    const checkLibrary = async () => {
      try {
        const isEmpty = await storage.isLibraryEmpty();
        setIsLibraryEmpty(isEmpty);
      } catch (err) {
        captureException(err);
        // Default to not empty if check fails to avoid blocking users
        setIsLibraryEmpty(false);
      }
    };

    checkLibrary();
  }, [storage]);

  useEffect(() => {
    if (initialData.mode === "receiver" && initialData.code) {
      mixpanelTrack("SyncRoleSelected", { role: "receiver", source: "url" });
    }
  }, [initialData]);

  const handleSetShowScanner = async (show: boolean) => {
    if (show) {
      try {
        await ensureBarcodeDetector();
      } catch (err) {
        captureException(err);
        addFlag({
          title: "Scanner Error",
          description: "Could not initialise the barcode scanner.",
          type: "error",
        });
        return;
      }
    }
    setShowScanner(show);
  };

  const handleStartHost = () => {
    mixpanelTrack("SyncRoleSelected", { role: "host" });
    setMode("host");
    setSyncError(undefined);
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setPairingCode(code);
    hostServiceRef.current?.start(code);
  };

  const handleStartJoin = () => {
    mixpanelTrack("SyncRoleSelected", { role: "receiver" });
    setMode("receiver");
    setSyncError(undefined);
  };

  const handleConnectReceiver = () => {
    if (manualCode.length === 6) {
      mixpanelTrack("SyncCodeManualEntered");
      setSyncError(undefined);
      receiverServiceRef.current?.start(manualCode);
    }
  };

  const pairingUrl = useMemo(() => {
    if (!pairingCode) return "";
    const url = new URL(window.location.href);
    url.searchParams.set("code", pairingCode);
    return url.toString();
  }, [pairingCode]);

  const handleScan = (text: string) => {
    if (text) {
      try {
        const url = new URL(text);
        const code = url.searchParams.get("code");
        if (code && code.length === 6) {
          mixpanelTrack("SyncQRCodeScanned");
          setManualCode(code);
          setShowScanner(false);
          setSyncError(undefined);
          receiverServiceRef.current?.start(code);
        }
      } catch (err) {
        captureException(err);
      }
    }
  };

  const isComplete =
    importingStatus !== null && importingStatus.processedRows.length === importingStatus.totalRows;
  const booksChanged =
    importingStatus?.processedRows.filter(
      (r) => !(r.result instanceof Error) && (r.result.addBook || r.result.updateBook)
    ).length || 0;
  const reviewsChanged =
    importingStatus?.processedRows.reduce(
      (acc, r) => acc + (!(r.result instanceof Error) ? r.result.addReviews : 0),
      0
    ) || 0;
  const importErrors =
    importingStatus?.processedRows
      .filter((r) => r.result instanceof Error || (r.result instanceof Object && r.result.error))
      .map((r) => ({ row: r.row })) || [];

  const handleBackToSelect = (evt: React.MouseEvent) => {
    evt.preventDefault();

    mixpanelTrack("SyncReset");
    hostServiceRef.current?.cleanup();
    receiverServiceRef.current?.cleanup();
    setMode("select");
    setManualCode("");
    setSyncError(undefined);
  };

  return (
    <PageLayout>
      <SEO
        title="Sync Library From Another Device - Den Stacks"
        description="Securely sync your library and reviews between devices using a private peer-to-peer connection."
      />

      <BackToPage
        url={mode === "host" || mode === "receiver" ? "/import/device" : "/"}
        pageTitle={mode === "host" || mode === "receiver" ? "Import" : "My books"}
        onClick={mode === "host" || mode === "receiver" ? handleBackToSelect : undefined}
      />

      <div className="rounded-lg bg-white p-8 shadow-sm">
        {isImporting || isComplete ? (
          <SyncProgressView
            importingStatus={importingStatus}
            isComplete={isComplete}
            booksChanged={booksChanged}
            reviewsChanged={reviewsChanged}
            importErrors={importErrors}
            onContinue={() => navigate("/")}
          />
        ) : mode === "select" ? (
          <SyncModeSelectView
            onStartHost={handleStartHost}
            onStartJoin={handleStartJoin}
            isLibraryEmpty={isLibraryEmpty}
          />
        ) : mode === "host" ? (
          <SyncHost
            syncState={syncState}
            syncError={syncError}
            pairingCode={pairingCode}
            pairingUrl={pairingUrl}
            onRestart={handleStartHost}
          />
        ) : mode === "receiver" ? (
          <SyncReceiverView
            syncState={syncState}
            syncError={syncError}
            manualCode={manualCode}
            showScanner={showScanner}
            onSetManualCode={setManualCode}
            onSetShowScanner={handleSetShowScanner}
            onConnect={handleConnectReceiver}
            onScan={handleScan}
          />
        ) : null}
      </div>
    </PageLayout>
  );
};
