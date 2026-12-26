import { describe, expect, it } from "vitest";
import { Base64Error, decodeBase64, encodeBase64 } from "./base64";

describe("Base64 logic", () => {
  it("encodes UTF-8 text", () => {
    expect(encodeBase64("hello")).toBe("aGVsbG8=");
    expect(encodeBase64("DevKit rules")).toBe(Buffer.from("DevKit rules", "utf8").toString("base64"));
    expect(encodeBase64("héllo 🌍")).toBe(Buffer.from("héllo 🌍", "utf8").toString("base64"));
    expect(encodeBase64("")).toBe("");
  });

  it("decodes standard Base64, including UTF-8 and whitespace", () => {
    expect(decodeBase64("aGVsbG8=")).toBe("hello");
    expect(decodeBase64("aGVs\nbG8=")).toBe("hello");
    expect(decodeBase64("aGVsbG8")).toBe("hello");
    expect(decodeBase64("8J+agA==")).toBe("🚀");
    expect(decodeBase64("")).toBe("");
  });

  it("encodes and decodes URL-safe Base64", () => {
    const source = "~~~???>>>";
    const standard = encodeBase64(source);
    const urlSafe = encodeBase64(source, true);

    expect(standard).toMatch(/[+/]/);
    expect(urlSafe).not.toMatch(/[+/=]/);
    expect(decodeBase64(urlSafe)).toBe(source);
    expect(decodeBase64(urlSafe, true)).toBe(source);
  });

  it("round-trips arbitrary Unicode text", () => {
    const samples = ["Καλημέρα κόσμε", "こんにちは世界", "مرحبا بالعالم", "emoji 🧪🔐✨", "line\nbreak\ttab"];
    for (const sample of samples) {
      expect(decodeBase64(encodeBase64(sample))).toBe(sample);
      expect(decodeBase64(encodeBase64(sample, true), true)).toBe(sample);
    }
  });

  it("rejects malformed Base64", () => {
    expect(() => decodeBase64("aGVsbG8*")).toThrowError(Base64Error);
    expect(() => decodeBase64("a")).toThrowError(/missing characters|impossible length/i);
    expect(() => decodeBase64("aGVsbG8==")).toThrowError(/padding/i);
    expect(() => decodeBase64("aGVsbG8=x")).toThrowError(Base64Error);
  });

  it("rejects bytes that are not valid UTF-8", () => {
    expect(() => decodeBase64("/w==")).toThrowError(/not valid UTF-8/i);
    expect(() => decodeBase64("////")).toThrowError(Base64Error);
  });
});
