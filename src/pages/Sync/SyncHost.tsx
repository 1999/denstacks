import React, { useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import {
  ArrowPathIcon,
  CheckIcon,
  ClipboardIcon,
  CloudArrowDownIcon,
} from "@heroicons/react/24/outline";
import type { SyncConnectionState } from "../../services/sync/shared";
import { H1 } from "../../components/Typography";
import { captureException } from "../../utils/sentry";

interface SyncHostProps {
  syncState: SyncConnectionState;
  syncError?: string;
  pairingCode: string | null;
  pairingUrl: string;
  onRestart: () => void;
}

export const SyncHost: React.FC<SyncHostProps> = ({
  syncState,
  syncError,
  pairingCode,
  pairingUrl,
  onRestart,
}) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(pairingCode || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      captureException(err);
    }
  };

  const statusContent = (
    <>
      {syncState === "connecting" && (
        <div className="flex items-center space-x-2 text-sm font-medium text-amber-600">
          <ArrowPathIcon className="h-4 w-4 animate-spin" />
          <span>Negotiating connection...</span>
        </div>
      )}
      {syncState === "transferring" && (
        <div className="text-library-burgundy-600 flex items-center space-x-2 text-sm font-medium">
          <CloudArrowDownIcon className="h-4 w-4 animate-bounce" />
          <span>Sending your library...</span>
        </div>
      )}
      {syncState === "timeout" && (
        <div className="flex flex-col items-center space-y-3 lg:items-start">
          <p className="text-sm font-medium text-red-600">Connection timed out.</p>
          <button
            onClick={onRestart}
            className="bg-library-burgundy-600 hover:bg-library-burgundy-700 mt-2 rounded-xl px-8 py-3 text-sm font-bold text-white shadow-sm transition-all active:scale-95"
          >
            Try again
          </button>
        </div>
      )}
      {syncState === "failed" && (
        <div className="flex flex-col items-center space-y-3 lg:items-start">
          <p className="text-sm font-medium text-red-600">{syncError || "Connection failed."}</p>
          <button
            onClick={onRestart}
            className="bg-library-burgundy-600 hover:bg-library-burgundy-700 mt-2 rounded-xl px-8 py-3 text-sm font-bold text-white shadow-sm transition-all active:scale-95"
          >
            Restart
          </button>
        </div>
      )}
      {syncState === "completed" && (
        <div className="flex items-center space-x-2 text-sm font-medium text-green-600">
          <CheckIcon className="h-5 w-5" />
          <span>Transfer complete!</span>
        </div>
      )}
      {(syncState === "idle" || syncState === "gathering") && (
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <div className="h-2 w-2 animate-pulse rounded-full bg-green-500"></div>
          <span>Waiting for other device to connect...</span>
        </div>
      )}
    </>
  );

  return (
    <>
      <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:gap-16">
        {/* Left Column: Instructions & Status */}
        <div className="flex-1">
          <H1>Scan to Sync</H1>
          <p className="text-library-brown-600 mt-4 text-lg leading-relaxed">
            Connect another device to your library to sync your books and reviews across all your
            browsers. Use a private peer-to-peer connection for maximum security.
          </p>

          <div className="mt-10 hidden space-y-6 border-t border-gray-100 pt-10 lg:block">
            <div className="flex items-start gap-4">
              <div className="bg-library-brown-100 text-library-brown-700 flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-serif text-sm font-bold">
                1
              </div>
              <div>
                <p className="text-library-brown-800 font-medium">Open this page</p>
                <p className="text-library-brown-500 text-sm">
                  Navigate to the Sync page on your other device.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="bg-library-brown-100 text-library-brown-700 flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-serif text-sm font-bold">
                2
              </div>
              <div>
                <p className="text-library-brown-800 font-medium">Scan or Join</p>
                <p className="text-library-brown-500 text-sm">
                  Choose "Join" and scan this QR code or enter the code.
                </p>
              </div>
            </div>

            <div className="mt-8 pt-4">{statusContent}</div>
          </div>
        </div>

        {/* Right Column: QR & Code */}
        <div className="flex flex-col items-center">
          <div className="bg-library-cream-50 w-full rounded-3xl p-8 ring-1 shadow-sm ring-black/5 lg:p-12">
            <div className="flex flex-col items-center">
              {syncState === "gathering" ? (
                <div className="flex h-[272px] w-[272px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-white/50 backdrop-blur-sm">
                  <ArrowPathIcon className="h-10 w-10 animate-spin text-gray-400" />
                  <p className="text-library-brown-500 mt-4 text-xs font-medium tracking-wider uppercase">
                    Generating code...
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border-8 border-white bg-white p-2 shadow-xl">
                  <QRCodeCanvas value={pairingUrl} size={240} level="H" marginSize={0} />
                </div>
              )}

              <div className="mt-10 w-full max-w-[280px]">
                <p className="text-library-brown-400 mb-3 text-center text-xs font-bold tracking-widest whitespace-nowrap uppercase">
                  Or use pairing code
                </p>
                <div className="border-library-brown-100 flex items-center justify-between rounded-2xl border bg-white p-1.5 shadow-sm">
                  <span className="text-library-brown-900 flex-1 text-center font-mono text-3xl font-bold tracking-widest">
                    {syncState === "gathering" ? "••••••" : pairingCode}
                  </span>
                  <button
                    onClick={copyToClipboard}
                    className="text-library-burgundy-600 hover:text-library-burgundy-700 bg-library-cream-100 hover:bg-library-cream-200 flex h-12 w-12 items-center justify-center rounded-xl transition-all active:scale-95"
                    title="Copy Pairing Code"
                  >
                    {copied ? (
                      <CheckIcon className="h-6 w-6" />
                    ) : (
                      <ClipboardIcon className="h-6 w-6" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Only: Status Area */}
      <div className="mt-12 border-t border-gray-100 pt-8 lg:hidden">{statusContent}</div>
    </>
  );
};
