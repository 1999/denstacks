import React from "react";
import { Scanner } from "@yudiel/react-qr-scanner";
import { QrCodeIcon, ArrowPathIcon, ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import type { SyncConnectionState } from "../../services/sync/shared";
import { H1 } from "../../components/Typography";

interface SyncReceiverViewProps {
  syncState: SyncConnectionState;
  syncError?: string;
  manualCode: string;
  showScanner: boolean;
  onSetManualCode: (code: string) => void;
  onSetShowScanner: (show: boolean) => void;
  onConnect: () => void;
  onScan: (text: string) => void;
}

export const SyncReceiverView: React.FC<SyncReceiverViewProps> = ({
  syncState,
  syncError,
  manualCode,
  showScanner,
  onSetManualCode,
  onSetShowScanner,
  onConnect,
  onScan,
}) => {
  const safetyNote = (
    <div className="flex items-start space-x-3 rounded-2xl border border-amber-100 bg-amber-50/50 p-6 text-left backdrop-blur-sm">
      <ExclamationTriangleIcon className="h-6 w-6 flex-shrink-0 text-amber-500" />
      <div>
        <p className="text-sm font-bold text-amber-900">Safety Note</p>
        <p className="mt-1 text-xs leading-relaxed text-amber-800">
          Ensure you trust the device you are connecting to. This will merge all books and reviews
          from the other device into your library.
        </p>
      </div>
    </div>
  );

  return (
    <>
      <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:gap-16">
        {/* Left Column: Instructions & Safety */}
        <div className="flex-1">
          <H1>Connect to Device</H1>
          <p className="text-library-brown-600 mt-4 text-lg leading-relaxed">
            Link this browser to your existing library. Once connected, your books and reviews will
            sync automatically.
          </p>

          <div className="mt-10 hidden space-y-8 border-t border-gray-100 pt-10 lg:block">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="bg-library-brown-100 text-library-brown-700 flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-serif text-sm font-bold">
                  1
                </div>
                <div>
                  <p className="text-library-brown-800 font-medium">Get the code</p>
                  <p className="text-library-brown-500 text-sm">
                    Open the Sync page on your other device and choose "Send Data".
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-library-brown-100 text-library-brown-700 flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-serif text-sm font-bold">
                  2
                </div>
                <div>
                  <p className="text-library-brown-800 font-medium">Link devices</p>
                  <p className="text-library-brown-500 text-sm">
                    Scan the QR code shown there, or enter the 6-digit manual code.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-12">{safetyNote}</div>
          </div>
        </div>

        {/* Right Column: Interaction area */}
        <div className="flex w-full flex-col items-center lg:max-w-md">
          <div className="bg-library-cream-50 w-full rounded-3xl p-8 ring-1 shadow-sm ring-black/5 lg:p-10">
            <div className="space-y-8">
              {showScanner ? (
                <div className="mx-auto w-full max-w-sm overflow-hidden rounded-2xl border-4 border-white bg-black shadow-xl">
                  <Scanner
                    onScan={(detected) => {
                      if (detected && detected[0]) {
                        onScan(detected[0].rawValue);
                      }
                    }}
                  />
                  <button
                    onClick={() => onSetShowScanner(false)}
                    className="w-full bg-white py-4 text-sm font-bold text-gray-600 transition-colors hover:bg-gray-50"
                  >
                    Cancel Scan
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => onSetShowScanner(true)}
                  className="bg-library-burgundy-600 hover:bg-library-burgundy-700 flex w-full items-center justify-center rounded-2xl py-5 text-lg font-bold text-white shadow-lg transition-all active:scale-95"
                >
                  <QrCodeIcon className="mr-3 h-6 w-6" />
                  Scan QR Code
                </button>
              )}

              <div className="relative">
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="border-library-brown-100 w-full border-t"></div>
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-library-cream-50 text-library-brown-400 px-4 text-xs font-bold tracking-widest uppercase">
                    Or manual code
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => onSetManualCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="000 000"
                  className="text-library-brown-900 focus:border-library-burgundy-500 focus:ring-library-burgundy-500 border-library-brown-100 block w-full rounded-2xl bg-white py-5 text-center font-mono text-4xl leading-none font-bold tracking-widest shadow-sm placeholder:font-sans placeholder:text-xl placeholder:font-normal placeholder:tracking-normal"
                  maxLength={6}
                  autoFocus
                />

                <button
                  disabled={
                    manualCode.length !== 6 ||
                    syncState === "connecting" ||
                    syncState === "transferring"
                  }
                  onClick={onConnect}
                  className="bg-library-brown-800 hover:bg-library-brown-900 focus:ring-library-brown-500 flex w-full items-center justify-center rounded-2xl py-5 text-lg font-bold text-white shadow-md transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {syncState === "connecting" || syncState === "transferring" ? (
                    <>
                      <ArrowPathIcon className="mr-3 h-6 w-6 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    "Connect & Import"
                  )}
                </button>

                {(syncState === "timeout" || syncState === "failed") && (
                  <p className="text-center text-sm font-medium text-red-600">
                    {syncState === "timeout" ? (
                      "Connection timed out."
                    ) : (
                      <>{syncError || "Connection failed."}</>
                    )}
                    <br />
                    Please check the code and try again.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Only: Safety Note */}
      <div className="mt-12 lg:hidden">{safetyNote}</div>
    </>
  );
};
