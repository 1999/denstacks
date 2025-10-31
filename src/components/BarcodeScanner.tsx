import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { extractIsbn13FromArray } from "../utils/isbn";
import { ensureBarcodeDetector } from "../utils/scanner";
import type { BarcodeDetectorPolyfill as BarcodeDetectorType } from "@undecaf/barcode-detector-polyfill";
import { captureException } from "../utils/sentry";

interface BarcodeScannerProps {
  onClose: () => void;
}

export const BarcodeScanner: React.FC<BarcodeScannerProps> = ({ onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [detector, setDetector] = useState<BarcodeDetectorType | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;

    async function initDetector() {
      try {
        await ensureBarcodeDetector();
        if (!mounted) return;

        // Verify if ean_13 is supported by the detector
        const supportedFormats = await window.BarcodeDetector.getSupportedFormats();
        if (supportedFormats.includes("ean_13")) {
          setDetector(new window.BarcodeDetector({ formats: ["ean_13"] }) as BarcodeDetectorType);
        } else {
          captureException(new Error("EAN-13 barcode detection is not supported on this device."));
          setError("EAN-13 barcode detection is not supported on this device.");
        }
      } catch (err) {
        captureException(err);

        if (mounted) {
          setError("Barcode detection is not supported on this device.");
        }
      }
    }

    initDetector();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let mounted = true;

    async function startCamera() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (mounted && videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Camera access error", err);
        if (mounted) {
          alert("Camera access is required to scan barcodes.");
          onClose();
        }
      }
    }

    startCamera();

    return () => {
      mounted = false;
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [onClose]);

  useEffect(() => {
    if (!detector || !videoRef.current) return;

    let mounted = true;
    let requestId: number;
    let lastCheck = 0;
    const THROTTLE_MS = 500;

    const detect = async (now: number) => {
      if (!mounted || !videoRef.current) return;

      // Only run detection every THROTTLE_MS
      if (now - lastCheck >= THROTTLE_MS) {
        lastCheck = now;

        if (videoRef.current.readyState === 4) {
          try {
            const barcodes = await detector.detect(videoRef.current);
            if (barcodes.length > 0 && mounted) {
              const rawValue = barcodes[0].rawValue;
              const isbn13 = extractIsbn13FromArray([rawValue]);
              if (isbn13) {
                navigate(`/isbn13/${isbn13}`);
                onClose();
                return; // Stop the loop on success
              }
            }
          } catch (err) {
            console.debug("Detection error", err);
          }
        }
      }

      requestId = requestAnimationFrame(detect);
    };

    requestId = requestAnimationFrame(detect);

    return () => {
      mounted = false;
      cancelAnimationFrame(requestId);
    };
  }, [detector, navigate, onClose]);

  const scannerContent = (
    <div className="fixed inset-0 z-[9999] flex h-screen w-screen flex-col bg-black">
      <div className="relative flex-1 overflow-hidden">
        <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover" />
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onClose();
          }}
          className="absolute top-[calc(1rem+env(safe-area-inset-top))] right-[calc(1rem+env(safe-area-inset-right))] z-50 rounded-full bg-black/50 p-2 text-white hover:bg-black/70 focus:ring-2 focus:ring-white focus:outline-none"
        >
          <XMarkIcon className="h-8 w-8" />
          <span className="sr-only">Close scanner</span>
        </button>

        {error && (
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-white">
            <p className="rounded bg-red-600/80 px-4 py-2">{error}</p>
          </div>
        )}
      </div>
      <div className="bg-library-cream-300 flex h-auto min-h-20 items-center justify-center px-4 py-4 pb-[env(safe-area-inset-bottom)]">
        <p className="text-library-brown-900 text-center font-medium">
          Point your camera at a book's barcode
        </p>
      </div>
    </div>
  );

  return createPortal(scannerContent, document.body);
};
