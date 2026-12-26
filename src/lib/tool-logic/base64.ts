const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

const LOOKUP = (() => {
  const table = new Int16Array(128).fill(-1);
  for (let index = 0; index < ALPHABET.length; index += 1) {
    table[ALPHABET.charCodeAt(index)] = index;
  }
  return table;
})();

export class Base64Error extends Error {
  constructor(message: string) {
    super(message);
    this.name = "Base64Error";
  }
}

function bytesToBase64(bytes: Uint8Array, urlSafe: boolean): string {
  let output = "";

  for (let index = 0; index < bytes.length; index += 3) {
    const first = bytes[index];
    const second = index + 1 < bytes.length ? bytes[index + 1] : undefined;
    const third = index + 2 < bytes.length ? bytes[index + 2] : undefined;

    output += ALPHABET[first >> 2];
    output += ALPHABET[((first & 0x03) << 4) | ((second ?? 0) >> 4)];

    if (second !== undefined) {
      output += ALPHABET[((second & 0x0f) << 2) | ((third ?? 0) >> 6)];
    } else if (!urlSafe) {
      output += "=";
    }

    if (third !== undefined) {
      output += ALPHABET[third & 0x3f];
    } else if (!urlSafe) {
      output += "=";
    }
  }

  return urlSafe ? output.replace(/\+/g, "-").replace(/\//g, "_") : output;
}

export function encodeBase64(input: string, urlSafe = false): string {
  if (typeof input !== "string") {
    throw new Base64Error("Input must be text.");
  }
  const bytes = new TextEncoder().encode(input);
  return bytesToBase64(bytes, urlSafe);
}

export function decodeBase64(input: string, _urlSafe = false): string {
  if (typeof input !== "string") {
    throw new Base64Error("Input must be text.");
  }

  const cleaned = input.replace(/\s+/g, "");
  if (cleaned === "") return "";

  const normalized = cleaned.replace(/-/g, "+").replace(/_/g, "/");

  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(normalized)) {
    const invalid = normalized.match(/[^A-Za-z0-9+/=]/);
    const character = invalid ? invalid[0] : "?";
    throw new Base64Error(`Invalid Base64: unexpected character "${character}".`);
  }

  const withoutPadding = normalized.replace(/=+$/, "");
  if (normalized.length % 4 === 0 && withoutPadding.length % 4 === 1) {
    throw new Base64Error("Invalid Base64: the input has an impossible length.");
  }
  if (withoutPadding.length % 4 === 1) {
    throw new Base64Error("Invalid Base64: the input is missing characters.");
  }
  if (normalized.includes("=") && normalized.length % 4 !== 0) {
    throw new Base64Error("Invalid Base64: padding is not valid for this input.");
  }

  const padded = withoutPadding + "=".repeat((4 - (withoutPadding.length % 4)) % 4);
  const output = new Uint8Array((padded.length / 4) * 3);
  let outputIndex = 0;

  for (let index = 0; index < padded.length; index += 4) {
    const a = LOOKUP[padded.charCodeAt(index)] ?? -1;
    const b = LOOKUP[padded.charCodeAt(index + 1)] ?? -1;
    const cChar = padded[index + 2];
    const dChar = padded[index + 3];
    const c = cChar === "=" ? 0 : (LOOKUP[cChar.charCodeAt(0)] ?? -1);
    const d = dChar === "=" ? 0 : (LOOKUP[dChar.charCodeAt(0)] ?? -1);

    if (a < 0 || b < 0 || c < 0 || d < 0) {
      throw new Base64Error("Invalid Base64: the input contains characters outside the alphabet.");
    }

    output[outputIndex++] = (a << 2) | (b >> 4);
    if (cChar !== "=") output[outputIndex++] = ((b & 0x0f) << 4) | (c >> 2);
    if (dChar !== "=") output[outputIndex++] = ((c & 0x03) << 6) | d;
  }

  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(output.subarray(0, outputIndex));
  } catch {
    throw new Base64Error("Decoded bytes are not valid UTF-8 text.");
  }
}
