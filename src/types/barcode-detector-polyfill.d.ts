declare module "@undecaf/barcode-detector-polyfill" {
  export class BarcodeDetectorPolyfill {
    constructor(options?: { formats?: string[] });
    detect(source: ImageBitmapSource): Promise<DetectedBarcode[]>;
    static getSupportedFormats(): Promise<string[]>;
  }

  export interface DetectedBarcode {
    boundingBox: DOMRectReadOnly;
    cornerPoints: { x: number; y: number }[];
    format: string;
    rawValue: string;
  }
}

interface Window {
  BarcodeDetector: typeof import("@undecaf/barcode-detector-polyfill").BarcodeDetector;
}
