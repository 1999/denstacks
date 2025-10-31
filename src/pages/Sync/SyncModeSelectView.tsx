import React from "react";
import { ComputerDesktopIcon, DevicePhoneMobileIcon } from "@heroicons/react/24/outline";
import { H1 } from "../../components/Typography";

interface SyncModeSelectViewProps {
  onStartHost: () => void;
  onStartJoin: () => void;
  isLibraryEmpty: boolean | null;
}

export const SyncModeSelectView: React.FC<SyncModeSelectViewProps> = ({
  onStartHost,
  onStartJoin,
  isLibraryEmpty,
}) => {
  const isLoading = isLibraryEmpty === null;

  return (
    <>
      <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:gap-16">
        {/* Left Column: Context & Info */}
        <div className="flex-1">
          <H1>Sync Library</H1>
          <p className="text-library-brown-600 mt-6 text-xl leading-relaxed">
            Take your books with you. Transfer your entire library and reviews between your laptop,
            phone, or tablet in seconds.
          </p>

          <div className="mt-12 hidden space-y-10 border-t border-gray-100 pt-12 lg:block">
            <div>
              <h3 className="text-library-brown-900 font-bold">Private & Secure</h3>
              <p className="text-library-brown-500 mt-2 text-sm leading-relaxed">
                Data is transferred directly between devices using peer-to-peer technology. Your
                library never touches our servers.
              </p>
            </div>
            <div>
              <h3 className="text-library-brown-900 font-bold">Universal Access</h3>
              <p className="text-library-brown-500 mt-2 text-sm leading-relaxed">
                Sync between different browsers and operating systems seamlessly without creating an
                account.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Mode Selection */}
        <div className="flex w-full flex-col gap-6 lg:max-w-md">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="border-library-burgundy-600 h-8 w-8 animate-spin rounded-full border-b-2"></div>
            </div>
          ) : (
            <>
              <button
                onClick={onStartHost}
                disabled={isLibraryEmpty}
                className={`group flex items-start gap-6 rounded-3xl border p-8 text-left transition-all ${
                  isLibraryEmpty
                    ? "cursor-not-allowed border-gray-100 bg-gray-50 opacity-75"
                    : "bg-library-cream-50 border-library-brown-100 hover:-translate-y-1 hover:bg-white hover:shadow-xl"
                }`}
              >
                <div
                  className={`shrink-0 rounded-2xl p-4 text-white shadow-lg transition-transform ${
                    isLibraryEmpty ? "bg-gray-400" : "bg-library-burgundy-600 group-hover:scale-110"
                  }`}
                >
                  <ComputerDesktopIcon className="h-8 w-8" />
                </div>
                <div>
                  <span
                    className={`block text-xl font-bold ${
                      isLibraryEmpty ? "text-gray-500" : "text-library-brown-900"
                    }`}
                  >
                    Send Data
                  </span>
                  <span
                    className={`mt-2 block text-sm leading-relaxed ${
                      isLibraryEmpty ? "text-gray-400" : "text-library-brown-500"
                    }`}
                  >
                    {isLibraryEmpty
                      ? "Your library is empty. Add some books or reviews first to share them with other devices."
                      : "Upload your existing library and reviews from this device to another one."}
                  </span>
                </div>
              </button>

              <button
                onClick={onStartJoin}
                className="group bg-library-cream-50 border-library-brown-100 flex items-start gap-6 rounded-3xl border p-8 text-left transition-all hover:-translate-y-1 hover:bg-white hover:shadow-xl"
              >
                <div className="bg-library-brown-600 shrink-0 rounded-2xl p-4 text-white shadow-lg transition-transform group-hover:scale-110">
                  <DevicePhoneMobileIcon className="h-8 w-8" />
                </div>
                <div>
                  <span className="text-library-brown-900 block text-xl font-bold">
                    Receive Data
                  </span>
                  <span className="text-library-brown-500 mt-2 block text-sm leading-relaxed">
                    Import your existing library and reviews from another device and keep it in
                    sync.
                  </span>
                </div>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Mobile Only: Privacy Note */}
      <div className="mt-12 border-t border-gray-100 pt-8 lg:hidden">
        <p className="text-library-brown-500 text-sm leading-relaxed">
          <b className="text-library-brown-800">Privacy First:</b> Data is transferred directly
          between devices via a private peer-to-peer connection.
        </p>
      </div>
    </>
  );
};
