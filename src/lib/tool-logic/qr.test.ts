import { describe, expect, it } from "vitest";
import {
  DEFAULT_QR_OPTIONS,
  QrToolError,
  generateQrDataUrl,
  normalizeHexColor,
  resolveQrOptions,
  validateQrInput,
} from "./qr";

describe("QR code generator logic", () => {
  it("validates content", () => {
    expect(validateQrInput("https://example.com")).toBeNull();
    expect(validateQrInput("")).toMatch(/enter text/i);
    expect(validateQrInput("   ")).toMatch(/enter text/i);
    expect(validateQrInput("a".repeat(2953))).toBeNull();
    expect(validateQrInput("a".repeat(2954))).toMatch(/at most 2,953 bytes/i);
    expect(validateQrInput("é".repeat(1477))).toMatch(/2,954 bytes/i);
  });

  it("normalizes hex colors", () => {
    expect(normalizeHexColor("#ABC")).toBe("#aabbcc");
    expect(normalizeHexColor(" #0F1714 ")).toBe("#0f1714");
    expect(normalizeHexColor("red")).toBeNull();
    expect(normalizeHexColor("#12345")).toBeNull();
    expect(normalizeHexColor("#gggggg")).toBeNull();
  });

  it("resolves and clamps options", () => {
    expect(resolveQrOptions()).toEqual(DEFAULT_QR_OPTIONS);
    expect(resolveQrOptions({ size: 10, margin: 99 })).toMatchObject({ size: 128, margin: 8 });
    expect(resolveQrOptions({ size: 99999, margin: -4 })).toMatchObject({ size: 1024, margin: 0 });
    expect(resolveQrOptions({ dark: "#000", light: "#FFF" })).toMatchObject({
      dark: "#000000",
      light: "#ffffff",
    });
  });

  it("rejects invalid options", () => {
    expect(() => resolveQrOptions({ errorCorrectionLevel: "Z" as never })).toThrowError(QrToolError);
    expect(() => resolveQrOptions({ dark: "black" })).toThrowError(/hex color/i);
    expect(() => resolveQrOptions({ light: "nope" })).toThrowError(/hex color/i);
    expect(() => resolveQrOptions({ dark: "#000000", light: "#000" })).toThrowError(/must be different/i);
  });

  it("generates a PNG data URL", async () => {
    const dataUrl = await generateQrDataUrl("https://example.com", { size: 240, margin: 2 });
    expect(dataUrl.startsWith("data:image/png;base64,")).toBe(true);
    expect(dataUrl.length).toBeGreaterThan(200);
  });

  it("rejects empty and oversized content", async () => {
    await expect(generateQrDataUrl("")).rejects.toThrowError(QrToolError);
    await expect(generateQrDataUrl("a".repeat(3000))).rejects.toThrowError(/at most 2,953 bytes/i);
  });

  it("reports content that is too long for the chosen error correction level", async () => {
    await expect(
      generateQrDataUrl("a".repeat(2000), { errorCorrectionLevel: "H" }),
    ).rejects.toThrowError(/too long/i);
  });
});
