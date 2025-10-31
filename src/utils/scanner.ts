/**
 * Ensures BarcodeDetector is available globally.
 * If not supported natively, loads and attaches the WASM polyfill.
 */
export async function ensureBarcodeDetector(): Promise<void> {
  try {
    await window["BarcodeDetector"].getSupportedFormats();
  } catch {
    const { BarcodeDetectorPolyfill } = await import("@undecaf/barcode-detector-polyfill");
    window["BarcodeDetector"] = BarcodeDetectorPolyfill;
  }
}
