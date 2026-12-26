import { md5, sha1 } from "@noble/hashes/legacy.js";
import { sha256, sha384, sha512 } from "@noble/hashes/sha2.js";
import { sha3_256 } from "@noble/hashes/sha3.js";
import { bytesToHex, utf8ToBytes } from "@noble/hashes/utils.js";

export const HASH_ALGORITHMS = ["MD5", "SHA-1", "SHA-256", "SHA-384", "SHA-512", "SHA3-256"] as const;

export type HashAlgorithm = (typeof HASH_ALGORITHMS)[number];

export interface HashInfo {
  id: HashAlgorithm;
  bits: number;
  hexLength: number;
  legacy: boolean;
  note: string;
}

export const HASH_INFO: Record<HashAlgorithm, HashInfo> = {
  MD5: {
    id: "MD5",
    bits: 128,
    hexLength: 32,
    legacy: true,
    note: "Fast and widely used for checksums. Not collision-safe for security.",
  },
  "SHA-1": {
    id: "SHA-1",
    bits: 160,
    hexLength: 40,
    legacy: true,
    note: "Legacy algorithm. Use SHA-256 or stronger for new security work.",
  },
  "SHA-256": {
    id: "SHA-256",
    bits: 256,
    hexLength: 64,
    legacy: false,
    note: "A strong default for integrity checks and signatures.",
  },
  "SHA-384": {
    id: "SHA-384",
    bits: 384,
    hexLength: 96,
    legacy: false,
    note: "A truncated SHA-512 variant with a larger digest.",
  },
  "SHA-512": {
    id: "SHA-512",
    bits: 512,
    hexLength: 128,
    legacy: false,
    note: "A strong 512-bit hash for high-security use.",
  },
  "SHA3-256": {
    id: "SHA3-256",
    bits: 256,
    hexLength: 64,
    legacy: false,
    note: "The Keccak-based SHA-3 standard with a 256-bit digest.",
  },
};

const HASHERS: Record<HashAlgorithm, (message: Uint8Array) => Uint8Array> = {
  MD5: md5,
  "SHA-1": sha1,
  "SHA-256": sha256,
  "SHA-384": sha384,
  "SHA-512": sha512,
  "SHA3-256": sha3_256,
};

export function hashText(text: string, algorithm: HashAlgorithm, uppercase = false): string {
  if (!(algorithm in HASHERS)) {
    throw new Error(`Unsupported hash algorithm: ${algorithm}`);
  }
  if (typeof text !== "string") {
    throw new TypeError("Input must be text.");
  }

  const digest = HASHERS[algorithm](utf8ToBytes(text));
  const hex = bytesToHex(digest);
  return uppercase ? hex.toUpperCase() : hex;
}

export function hashAll(
  text: string,
  options: { uppercase?: boolean } = {},
): Record<HashAlgorithm, string> {
  const uppercase = options.uppercase ?? false;
  return HASH_ALGORITHMS.reduce(
    (result, algorithm) => {
      result[algorithm] = hashText(text, algorithm, uppercase);
      return result;
    },
    {} as Record<HashAlgorithm, string>,
  );
}
