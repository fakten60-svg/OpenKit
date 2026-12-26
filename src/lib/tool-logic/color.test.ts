import { describe, expect, it } from "vitest";
import {
  ColorToolError,
  compositeOver,
  contrastAgainst,
  contrastRatio,
  formatColor,
  hslToRgb,
  normalizeHue,
  parseColor,
  relativeLuminance,
  rgbToHex,
  rgbToHsl,
  rgbToHsv,
} from "./color";

describe("color parsing", () => {
  it("parses 3, 4, 6, and 8 digit hex colors with or without a hash", () => {
    expect(parseColor("#fff")).toEqual({ r: 255, g: 255, b: 255, a: 1 });
    expect(parseColor("#127a55")).toEqual({ r: 18, g: 122, b: 85, a: 1 });
    expect(parseColor("127A55")).toEqual({ r: 18, g: 122, b: 85, a: 1 });
    expect(parseColor("#f008")).toEqual({ r: 255, g: 0, b: 0, a: 136 / 255 });
    expect(parseColor("#11223380")).toEqual({
      r: 17,
      g: 34,
      b: 51,
      a: 128 / 255,
    });
  });

  it("parses rgb() and rgba() in comma and space syntax", () => {
    expect(parseColor("rgb(18, 122, 85)")).toEqual({ r: 18, g: 122, b: 85, a: 1 });
    expect(parseColor("rgb(18 122 85)")).toEqual({ r: 18, g: 122, b: 85, a: 1 });
    expect(parseColor("rgba(255, 0, 0, 0.5)")).toEqual({ r: 255, g: 0, b: 0, a: 0.5 });
    expect(parseColor("rgb(255 0 0 / 50%)")).toEqual({ r: 255, g: 0, b: 0, a: 0.5 });
    expect(parseColor("rgb(100%, 0%, 50%)")).toEqual({ r: 255, g: 0, b: 128, a: 1 });
  });

  it("parses hsl() and hsla() with hue units and alpha", () => {
    expect(parseColor("hsl(0 100% 50%)")).toEqual({ r: 255, g: 0, b: 0, a: 1 });
    expect(parseColor("hsl(120, 100%, 50%)")).toEqual({ r: 0, g: 255, b: 0, a: 1 });
    expect(parseColor("hsla(240 100% 50% / 25%)")).toEqual({ r: 0, g: 0, b: 255, a: 0.25 });
    expect(parseColor("hsl(0.5turn 100% 50%)")).toEqual({ r: 0, g: 255, b: 255, a: 1 });
    expect(parseColor("hsl(200grad 100% 50%)")).toEqual({ r: 0, g: 255, b: 255, a: 1 });
    expect(parseColor("hsl(3.14159rad 100% 50%)")).toEqual({ r: 0, g: 255, b: 255, a: 1 });
  });

  it("rejects empty, malformed, and out-of-range colors with clear messages", () => {
    expect(() => parseColor("")).toThrowError(ColorToolError);
    expect(() => parseColor("not-a-color")).toThrowError(/Could not read that color/);
    expect(() => parseColor("#12")).toThrowError(ColorToolError);
    expect(() => parseColor("#ggg")).toThrowError(ColorToolError);
    expect(() => parseColor("rgb(256, 0, 0)")).toThrowError(/Red must be between/);
    expect(() => parseColor("rgb(0 0)")).toThrowError(/three color values/);
    expect(() => parseColor("rgb(0 0 0 / 120%)")).toThrowError(/Alpha must be/);
    expect(() => parseColor("rgb(0 0 0 / 2)")).toThrowError(/Alpha must be/);
    expect(() => parseColor("hsl(abc 50% 50%)")).toThrowError(/Hue must be/);
    expect(() => parseColor("hsl(120 120% 50%)")).toThrowError(/Saturation must be/);
    expect(() => parseColor("hsl(120 50% 150%)")).toThrowError(/Lightness must be/);
    expect(() => parseColor("rgb(0 0 0 / 50% / 1)")).toThrowError(/single slash/);
  });
});

describe("color conversions and formatting", () => {
  it("converts between RGB, HEX, HSL, and HSV", () => {
    expect(rgbToHex({ r: 18, g: 122, b: 85 })).toBe("#127a55");
    expect(rgbToHex({ r: 255, g: 0, b: 0 }, 0.5)).toBe("#ff000080");
    expect(rgbToHsl({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 100, l: 50 });
    expect(rgbToHsl({ r: 255, g: 255, b: 255 })).toEqual({ h: 0, s: 0, l: 100 });
    expect(rgbToHsl({ r: 0, g: 0, b: 0 })).toEqual({ h: 0, s: 0, l: 0 });
    expect(rgbToHsl({ r: 18, g: 122, b: 85 })).toEqual({ h: 159, s: 74, l: 27 });
    expect(rgbToHsv({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 100, v: 100 });
    expect(rgbToHsv({ r: 18, g: 122, b: 85 })).toEqual({ h: 159, s: 85, v: 48 });
    expect(hslToRgb(0, 100, 50)).toEqual({ r: 255, g: 0, b: 0 });
    expect(hslToRgb(120, 100, 50)).toEqual({ r: 0, g: 255, b: 0 });
    expect(hslToRgb(240, 100, 50)).toEqual({ r: 0, g: 0, b: 255 });
    expect(hslToRgb(0, 0, 50)).toEqual({ r: 128, g: 128, b: 128 });
  });

  it("round-trips common HSL and RGB colors", () => {
    for (const color of [
      { r: 18, g: 122, b: 85 },
      { r: 255, g: 128, b: 0 },
      { r: 33, g: 150, b: 243 },
    ]) {
      const rgb = { r: color.r, g: color.g, b: color.b };
      const hsl = rgbToHsl(rgb);
      const roundTripped = hslToRgb(hsl.h, hsl.s, hsl.l);
      expect(Math.abs(roundTripped.r - color.r)).toBeLessThanOrEqual(2);
      expect(Math.abs(roundTripped.g - color.g)).toBeLessThanOrEqual(2);
      expect(Math.abs(roundTripped.b - color.b)).toBeLessThanOrEqual(2);
    }
  });

  it("normalizes hue values", () => {
    expect(normalizeHue(-30)).toBe(330);
    expect(normalizeHue(390)).toBe(30);
    expect(normalizeHue(360)).toBe(0);
  });

  it("formats opaque and transparent colors as CSS values", () => {
    expect(formatColor({ r: 18, g: 122, b: 85, a: 1 })).toEqual({
      hex: "#127a55",
      rgb: "rgb(18, 122, 85)",
      hsl: "hsl(159, 74%, 27%)",
      hsv: "hsv(159, 85%, 48%)",
    });
    expect(formatColor({ r: 255, g: 0, b: 0, a: 0.5 })).toEqual({
      hex: "#ff000080",
      rgb: "rgba(255, 0, 0, 0.5)",
      hsl: "hsla(0, 100%, 50%, 0.5)",
      hsv: "hsv(0, 100%, 100%)",
    });
  });
});

describe("color contrast", () => {
  it("computes relative luminance and contrast ratios", () => {
    expect(relativeLuminance({ r: 0, g: 0, b: 0 })).toBe(0);
    expect(relativeLuminance({ r: 255, g: 255, b: 255 })).toBeCloseTo(1, 5);
    expect(contrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })).toBeCloseTo(21, 5);
    expect(contrastRatio({ r: 18, g: 122, b: 85 }, { r: 18, g: 122, b: 85 })).toBeCloseTo(1, 5);
    expect(
      contrastRatio({ r: 119, g: 119, b: 119 }, { r: 255, g: 255, b: 255 }),
    ).toBeCloseTo(4.48, 2);
  });

  it("reports WCAG AA and AAA pass flags", () => {
    const blackOnWhite = contrastAgainst({ r: 0, g: 0, b: 0, a: 1 }, "white");
    expect(blackOnWhite.normalAA).toBe(true);
    expect(blackOnWhite.normalAAA).toBe(true);
    expect(blackOnWhite.largeAA).toBe(true);
    expect(blackOnWhite.largeAAA).toBe(true);

    const grayOnWhite = contrastAgainst({ r: 136, g: 136, b: 136, a: 1 }, "white");
    expect(grayOnWhite.normalAA).toBe(false);
    expect(grayOnWhite.largeAA).toBe(true);
  });

  it("composites alpha over the background before measuring contrast", () => {
    expect(compositeOver({ r: 0, g: 0, b: 0 }, 0.5, { r: 255, g: 255, b: 255 })).toEqual({
      r: 128,
      g: 128,
      b: 128,
    });
    const transparentBlack = contrastAgainst({ r: 0, g: 0, b: 0, a: 0 }, "white");
    expect(transparentBlack.composited).toEqual({ r: 255, g: 255, b: 255 });
    expect(transparentBlack.ratio).toBeCloseTo(1, 5);
    expect(transparentBlack.normalAA).toBe(false);
  });
});
