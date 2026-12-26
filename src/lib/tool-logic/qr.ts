import QRCode from "qrcode";

export type QrErrorCorrectionLevel = "L" | "M" | "Q" | "H";

export interface QrOptions {
  size: number;
  margin: number;
  errorCorrectionLevel: QrErrorCorrectionLevel;
  dark: string;
  light: string;
}

export const QR_LIMITS = {
  minSize: 128,
  maxSize: 1024,
  minMargin: 0,
  maxMargin: 8,
  maxContentBytes: 2953,
} as const;

export const QR_ERROR_LEVELS: Array<{ id: QrErrorCorrectionLevel; label: string; recovery: string }> = [
  { id: "L", label: "L — Low", recovery: "About 7% recovery" },
  { id: "M", label: "M — Medium", recovery: "About 15% recovery" },
  { id: "Q", label: "Q — Quartile", recovery: "About 25% recovery" },
  { id: "H", label: "H — High", recovery: "About 30% recovery" },
];

export const DEFAULT_QR_OPTIONS: QrOptions = {
  size: 360,
  margin: 2,
  errorCorrectionLevel: "M",
  dark: "#0f1714",
  light: "#ffffff",
};

export class QrToolError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "QrToolError";
  }
}

export function normalizeHexColor(input: string): string | null {
  const value = input.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(value)) return value;
  if (/^#[0-9a-f]{3}$/.test(value)) {
    return `#${value
      .slice(1)
      .split("")
      .map((character) => character + character)
      .join("")}`;
  }
  return null;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function validateQrInput(text: string): string | null {
  if (typeof text !== "string" || text.trim() === "") {
    return "Enter text or a URL to generate a QR code.";
  }

  const bytes = new TextEncoder().encode(text).length;
  if (bytes > QR_LIMITS.maxContentBytes) {
    return `This content is ${bytes.toLocaleString("en-US")} bytes. A QR code can hold at most ${QR_LIMITS.maxContentBytes.toLocaleString("en-US")} bytes. Shorten it or use a lower error correction level.`;
  }

  return null;
}

export function resolveQrOptions(options: Partial<QrOptions> = {}): QrOptions {
  const size = clamp(options.size ?? DEFAULT_QR_OPTIONS.size, QR_LIMITS.minSize, QR_LIMITS.maxSize);
  const margin = clamp(options.margin ?? DEFAULT_QR_OPTIONS.margin, QR_LIMITS.minMargin, QR_LIMITS.maxMargin);

  const errorCorrectionLevel = options.errorCorrectionLevel ?? DEFAULT_QR_OPTIONS.errorCorrectionLevel;
  if (!QR_ERROR_LEVELS.some((level) => level.id === errorCorrectionLevel)) {
    throw new QrToolError("Choose a valid error correction level: L, M, Q, or H.");
  }

  const dark = normalizeHexColor(options.dark ?? DEFAULT_QR_OPTIONS.dark);
  const light = normalizeHexColor(options.light ?? DEFAULT_QR_OPTIONS.light);

  if (!dark) throw new QrToolError("Foreground color must be a hex color such as #0f1714.");
  if (!light) throw new QrToolError("Background color must be a hex color such as #ffffff.");
  if (dark === light) {
    throw new QrToolError("Foreground and background colors must be different so the code can be scanned.");
  }

  return { size, margin, errorCorrectionLevel, dark, light };
}

export async function generateQrDataUrl(
  text: string,
  options: Partial<QrOptions> = {},
): Promise<string> {
  const inputError = validateQrInput(text);
  if (inputError) throw new QrToolError(inputError);

  const resolved = resolveQrOptions(options);

  try {
    return await QRCode.toDataURL(text, {
      errorCorrectionLevel: resolved.errorCorrectionLevel,
      margin: resolved.margin,
      width: resolved.size,
      color: {
        dark: resolved.dark,
        light: resolved.light,
      },
      type: "image/png",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (/too big|too large|code length overflow/i.test(message)) {
      throw new QrToolError(
        "This content is too long for the selected error correction level. Shorten it or choose a lower level.",
      );
    }
    throw new QrToolError("Could not generate a QR code from this content.");
  }
}
