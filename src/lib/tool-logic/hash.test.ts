import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { HASH_ALGORITHMS, HASH_INFO, hashAll, hashText } from "./hash";

describe("Hash generator logic", () => {
  it("matches known test vectors for every algorithm", () => {
    expect(hashText("hello", "MD5")).toBe("5d41402abc4b2a76b9719d911017c592");
    expect(hashText("hello", "SHA-1")).toBe("aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d");
    expect(hashText("hello", "SHA-256")).toBe(
      "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824",
    );
    expect(hashText("hello", "SHA-384")).toBe(
      "59e1748777448c69de6b800d7a33bbfb9ff1b463e44354c3553bcdb9c666fa90125a3c79f90397bdf5f6a13de828684f",
    );
    expect(hashText("hello", "SHA-512")).toBe(
      "9b71d224bd62f3785d96d46ad3ea3d73319bfbc2890caadae2dff72519673ca72323c3d99ba5c11d7c7acc6e14b8c5da0c4663475c2e5c3adef46f73bcdec043",
    );
    expect(hashText("hello", "SHA3-256")).toBe(
      "3338be694f50c5f338814986cdf0686453a888b84f424d792af4b9202398f392",
    );
  });

  it("hashes the empty string correctly", () => {
    expect(hashText("", "MD5")).toBe("d41d8cd98f00b204e9800998ecf8427e");
    expect(hashText("", "SHA-256")).toBe(
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    );
  });

  it("hashes Unicode text as UTF-8", () => {
    const text = "héllo 🌍";
    expect(hashText(text, "SHA-256")).toBe(createHash("sha256").update(text, "utf8").digest("hex"));
    expect(hashText(text, "SHA-512")).toBe(createHash("sha512").update(text, "utf8").digest("hex"));
  });

  it("supports uppercase hex output", () => {
    const digest = hashText("hello", "SHA-256", true);
    expect(digest).toBe(digest.toUpperCase());
    expect(digest).toBe("2CF24DBA5FB0A30E26E83B2AC5B9E29E1B161E5C1FA7425E73043362938B9824");
  });

  it("returns all algorithms in a stable order with correct lengths", () => {
    const hashes = hashAll("DevKit");
    expect(Object.keys(hashes)).toEqual([...HASH_ALGORITHMS]);
    for (const algorithm of HASH_ALGORITHMS) {
      expect(hashes[algorithm]).toHaveLength(HASH_INFO[algorithm].hexLength);
      expect(hashes[algorithm]).toMatch(/^[0-9a-f]+$/);
    }
  });

  it("rejects unsupported algorithms", () => {
    expect(() => hashText("hello", "SHA-999" as never)).toThrow(/unsupported/i);
  });
});
