import React, { useState, Suspense, lazy } from "react";
import { QrCodeIcon } from "@heroicons/react/24/outline";

const BarcodeScanner = lazy(() =>
  import("./BarcodeScanner").then((m) => ({ default: m.BarcodeScanner }))
);

export const BarcodeScanButton: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="bg-library-cream-400 text-library-brown-700 hover:bg-library-cream-500 hover:text-library-brown-900 focus:ring-library-burgundy-500 inline-flex items-center justify-center rounded-md p-2 focus:ring-2 focus:outline-none focus:ring-inset"
        title="Scan barcode"
      >
        <QrCodeIcon className="h-6 w-6" aria-hidden="true" />
        <span className="sr-only">Scan ISBN barcode</span>
      </button>

      {isOpen && (
        <Suspense fallback={null}>
          <BarcodeScanner onClose={() => setIsOpen(false)} />
        </Suspense>
      )}
    </>
  );
};
