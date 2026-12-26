export interface UuidOptions {
  uppercase?: boolean;
  hyphens?: boolean;
}

export const MIN_UUID_COUNT = 1;
export const MAX_UUID_COUNT = 100;

export function generateUuidV4(options: UuidOptions = {}): string {
  const { uppercase = false, hyphens = true } = options;
  const cryptoObject = typeof globalThis !== "undefined" ? globalThis.crypto : undefined;

  if (!cryptoObject || typeof cryptoObject.getRandomValues !== "function") {
    throw new Error("Secure random numbers are not available in this browser.");
  }

  const bytes = new Uint8Array(16);
  cryptoObject.getRandomValues(bytes);

  // RFC 9562 / RFC 4122 version 4 and variant 10xx.
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

  let uuid = hyphens
    ? `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
    : hex;

  if (uppercase) uuid = uuid.toUpperCase();
  return uuid;
}

export function validateUuidCount(count: number): string | null {
  if (!Number.isInteger(count)) return "Count must be a whole number.";
  if (count < MIN_UUID_COUNT) return `Generate at least ${MIN_UUID_COUNT} UUID.`;
  if (count > MAX_UUID_COUNT) return `Generate no more than ${MAX_UUID_COUNT} UUIDs at once.`;
  return null;
}

export function generateUuids(count: number, options: UuidOptions = {}): string[] {
  const error = validateUuidCount(count);
  if (error) throw new RangeError(error);

  return Array.from({ length: count }, () => generateUuidV4(options));
}
