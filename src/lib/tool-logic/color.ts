export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface RgbaColor extends RgbColor {
  a: number;
}

export interface HslValue {
  h: number;
  s: number;
  l: number;
}

export interface HsvValue {
  h: number;
  s: number;
  v: number;
}

export interface ColorFormats {
  hex: string;
  rgb: string;
  hsl: string;
  hsv: string;
}

export interface ContrastResult {
  background: "white" | "black";
  composited: RgbColor;
  ratio: number;
  normalAA: boolean;
  normalAAA: boolean;
  largeAA: boolean;
  largeAAA: boolean;
}

export class ColorToolError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ColorToolError";
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function roundChannel(value: number): number {
  return Math.round(clamp(value, 0, 255));
}

export function normalizeHue(hue: number): number {
  const normalized = hue % 360;
  return normalized < 0 ? normalized + 360 : normalized;
}

function hueFromRgb(red: number, green: number, blue: number, max: number, delta: number): number {
  if (delta === 0) return 0;
  let hue: number;
  if (max === red) {
    hue = ((green - blue) / delta) % 6;
  } else if (max === green) {
    hue = (blue - red) / delta + 2;
  } else {
    hue = (red - green) / delta + 4;
  }
  return normalizeHue(hue * 60);
}

export function rgbToHex(color: RgbColor, alpha?: number): string {
  const toHex = (value: number) => roundChannel(value).toString(16).padStart(2, "0");
  const base = `#${toHex(color.r)}${toHex(color.g)}${toHex(color.b)}`;
  if (alpha === undefined || alpha >= 1) return base;
  return `${base}${toHex(clamp(alpha, 0, 1) * 255)}`;
}

export function hslToRgb(hue: number, saturation: number, lightness: number): RgbColor {
  const h = normalizeHue(hue) / 360;
  const s = clamp(saturation, 0, 100) / 100;
  const l = clamp(lightness, 0, 100) / 100;

  if (s === 0) {
    const value = Math.round(l * 255);
    return { r: value, g: value, b: value };
  }

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const channel = (offset: number) => {
    let t = offset;
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };

  return {
    r: roundChannel(channel(h + 1 / 3) * 255),
    g: roundChannel(channel(h) * 255),
    b: roundChannel(channel(h - 1 / 3) * 255),
  };
}

export function rgbToHsl(color: RgbColor): HslValue {
  const red = roundChannel(color.r) / 255;
  const green = roundChannel(color.g) / 255;
  const blue = roundChannel(color.b) / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  const lightness = (max + min) / 2;
  const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));

  return {
    h: Math.round(hueFromRgb(red, green, blue, max, delta)),
    s: Math.round(clamp(saturation * 100, 0, 100)),
    l: Math.round(clamp(lightness * 100, 0, 100)),
  };
}

export function rgbToHsv(color: RgbColor): HsvValue {
  const red = roundChannel(color.r) / 255;
  const green = roundChannel(color.g) / 255;
  const blue = roundChannel(color.b) / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;

  return {
    h: Math.round(hueFromRgb(red, green, blue, max, delta)),
    s: Math.round(clamp((max === 0 ? 0 : delta / max) * 100, 0, 100)),
    v: Math.round(clamp(max * 100, 0, 100)),
  };
}

function parseAlpha(token: string | undefined): number {
  if (token === undefined) return 1;
  const trimmed = token.trim();
  if (trimmed === "") {
    throw new ColorToolError("Alpha must be a number from 0 to 1, or a percentage from 0% to 100%.");
  }
  const isPercent = trimmed.endsWith("%");
  const raw = Number(isPercent ? trimmed.slice(0, -1) : trimmed);
  if (!Number.isFinite(raw)) {
    throw new ColorToolError("Alpha must be a number from 0 to 1, or a percentage from 0% to 100%.");
  }
  const alpha = isPercent ? raw / 100 : raw;
  if (alpha < 0 || alpha > 1) {
    throw new ColorToolError("Alpha must be between 0 and 1, or between 0% and 100%.");
  }
  return alpha;
}

function parseHue(token: string): number {
  const match = token.trim().match(/^(-?(?:\d+\.?\d*|\.\d+))(deg|grad|rad|turn)?$/i);
  if (!match) {
    throw new ColorToolError("Hue must be a number with an optional unit: deg, grad, rad, or turn.");
  }
  let value = Number(match[1]);
  const unit = (match[2] ?? "deg").toLowerCase();
  if (unit === "turn") value *= 360;
  else if (unit === "grad") value *= 0.9;
  else if (unit === "rad") value *= 180 / Math.PI;
  return normalizeHue(value);
}

function parseRgbChannel(token: string, label: string): number {
  const trimmed = token.trim();
  const isPercent = trimmed.endsWith("%");
  const raw = Number(isPercent ? trimmed.slice(0, -1) : trimmed);
  const max = isPercent ? 100 : 255;
  if (!Number.isFinite(raw) || raw < 0 || raw > max) {
    throw new ColorToolError(
      `${label} must be between 0 and 255, or a percentage between 0% and 100%.`,
    );
  }
  return roundChannel(isPercent ? (raw / 100) * 255 : raw);
}

function parsePercent(token: string, label: string): number {
  const trimmed = token.trim().replace(/%$/, "");
  const raw = Number(trimmed);
  if (!Number.isFinite(raw) || raw < 0 || raw > 100) {
    throw new ColorToolError(`${label} must be a percentage between 0% and 100%.`);
  }
  return raw;
}

export function parseColor(input: string): RgbaColor {
  if (typeof input !== "string") {
    throw new ColorToolError("Enter a color value.");
  }
  const value = input.trim().toLowerCase();
  if (value === "") {
    throw new ColorToolError(
      "Enter a color such as #127a55, rgb(18 122 85), or hsl(160 79% 27%).",
    );
  }

  const hexMatch = value.match(/^#?([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/);
  if (hexMatch) {
    const digits = hexMatch[1];
    const expanded =
      digits.length <= 4
        ? digits
            .split("")
            .map((character) => character + character)
            .join("")
        : digits;
    return {
      r: Number.parseInt(expanded.slice(0, 2), 16),
      g: Number.parseInt(expanded.slice(2, 4), 16),
      b: Number.parseInt(expanded.slice(4, 6), 16),
      a: expanded.length === 8 ? Number.parseInt(expanded.slice(6, 8), 16) / 255 : 1,
    };
  }

  const functionMatch = value.match(/^(rgba?|hsla?)\(([^()]*)\)$/);
  if (!functionMatch) {
    throw new ColorToolError(
      "Could not read that color. Use HEX (#127a55), rgb(), rgba(), hsl(), or hsla().",
    );
  }

  const functionName = functionMatch[1];
  let body = functionMatch[2].trim();
  const slashParts = body.split("/");
  if (slashParts.length > 2) {
    throw new ColorToolError("Use a single slash before the alpha value.");
  }
  let alphaToken: string | undefined;
  if (slashParts.length === 2) {
    alphaToken = slashParts[1].trim();
    body = slashParts[0].trim();
  }
  const tokens = body.split(/[\s,]+/).filter(Boolean);
  if (tokens.length === 4 && alphaToken === undefined) {
    alphaToken = tokens.pop();
  }
  if (tokens.length !== 3) {
    throw new ColorToolError(
      `${functionName}() needs three color values${alphaToken === undefined ? "" : " plus alpha"}.`,
    );
  }
  const alpha = parseAlpha(alphaToken);

  if (functionName.startsWith("rgb")) {
    return {
      r: parseRgbChannel(tokens[0], "Red"),
      g: parseRgbChannel(tokens[1], "Green"),
      b: parseRgbChannel(tokens[2], "Blue"),
      a: alpha,
    };
  }

  const hsl = {
    h: parseHue(tokens[0]),
    s: parsePercent(tokens[1], "Saturation"),
    l: parsePercent(tokens[2], "Lightness"),
  };
  return { ...hslToRgb(hsl.h, hsl.s, hsl.l), a: alpha };
}

function formatAlpha(alpha: number): string {
  return String(Number(clamp(alpha, 0, 1).toFixed(3)));
}

export function formatColor(input: RgbaColor): ColorFormats {
  const color = {
    r: roundChannel(input.r),
    g: roundChannel(input.g),
    b: roundChannel(input.b),
    a: clamp(input.a, 0, 1),
  };
  const alpha = formatAlpha(color.a);
  const hsl = rgbToHsl(color);
  const hsv = rgbToHsv(color);
  const transparent = color.a < 1;

  return {
    hex: rgbToHex(color, transparent ? color.a : undefined),
    rgb: transparent
      ? `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha})`
      : `rgb(${color.r}, ${color.g}, ${color.b})`,
    hsl: transparent
      ? `hsla(${hsl.h}, ${hsl.s}%, ${hsl.l}%, ${alpha})`
      : `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
    hsv: `hsv(${hsv.h}, ${hsv.s}%, ${hsv.v}%)`,
  };
}

export function compositeOver(foreground: RgbColor, alpha: number, background: RgbColor): RgbColor {
  const a = clamp(alpha, 0, 1);
  return {
    r: Math.round(foreground.r * a + background.r * (1 - a)),
    g: Math.round(foreground.g * a + background.g * (1 - a)),
    b: Math.round(foreground.b * a + background.b * (1 - a)),
  };
}

export function relativeLuminance(color: RgbColor): number {
  const linearize = (channel: number) => {
    const value = roundChannel(channel) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return (
    0.2126 * linearize(color.r) + 0.7152 * linearize(color.g) + 0.0722 * linearize(color.b)
  );
}

export function contrastRatio(first: RgbColor, second: RgbColor): number {
  const firstLuminance = relativeLuminance(first);
  const secondLuminance = relativeLuminance(second);
  const lighter = Math.max(firstLuminance, secondLuminance);
  const darker = Math.min(firstLuminance, secondLuminance);
  return (lighter + 0.05) / (darker + 0.05);
}

export function contrastAgainst(color: RgbaColor, background: "white" | "black"): ContrastResult {
  const base = background === "white" ? { r: 255, g: 255, b: 255 } : { r: 0, g: 0, b: 0 };
  const composited = compositeOver(color, color.a, base);
  const ratio = contrastRatio(composited, base);

  return {
    background,
    composited,
    ratio,
    normalAA: ratio >= 4.5,
    normalAAA: ratio >= 7,
    largeAA: ratio >= 3,
    largeAAA: ratio >= 4.5,
  };
}
