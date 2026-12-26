import { describe, expect, it } from "vitest";
import { UrlToolError, decodeUrl, encodeUrl } from "./url";

describe("URL encoder and decoder logic", () => {
  it("encodes components", () => {
    expect(encodeUrl("hello world")).toBe("hello%20world");
    expect(encodeUrl("a&b=c?d/e#f")).toBe("a%26b%3Dc%3Fd%2Fe%23f");
    expect(encodeUrl("café 🚀")).toBe("caf%C3%A9%20%F0%9F%9A%80");
    expect(encodeUrl("")).toBe("");
  });

  it("decodes components", () => {
    expect(decodeUrl("hello%20world")).toBe("hello world");
    expect(decodeUrl("a%26b%3Dc%3Fd")).toBe("a&b=c?d");
    expect(decodeUrl("caf%C3%A9%20%F0%9F%9A%80")).toBe("café 🚀");
    expect(decodeUrl("plain-text._~")).toBe("plain-text._~");
  });

  it("keeps reserved characters in full URL mode", () => {
    const url = "https://example.com/search?q=hello world&lang=en#top";
    expect(encodeUrl(url, "full")).toBe("https://example.com/search?q=hello%20world&lang=en#top");
    expect(decodeUrl("https://example.com/search?q=hello%20world&lang=en", "full")).toBe(
      "https://example.com/search?q=hello world&lang=en",
    );
    expect(decodeUrl("a%26b%3Dc", "full")).toBe("a%26b%3Dc");
  });

  it("round-trips values in component mode", () => {
    const value = "name=Ada Lovelace & city=London/UK?x=1#top ✓";
    expect(decodeUrl(encodeUrl(value))).toBe(value);
    expect(decodeUrl(encodeUrl(value, "full"), "full")).toBe(value);
  });

  it("reports invalid percent-encoding", () => {
    expect(() => decodeUrl("%")).toThrowError(UrlToolError);
    expect(() => decodeUrl("%E0%A4%A")).toThrowError(/invalid percent-encoding/i);
    expect(() => decodeUrl("100%")).toThrowError(UrlToolError);
    expect(decodeUrl("hello%20world", "full")).toBe("hello world");
    expect(() => decodeUrl("%E0%A4%A", "full")).toThrowError(UrlToolError);
  });

  it("reports lone surrogates that cannot be encoded", () => {
    expect(() => encodeUrl("\uD800")).toThrowError(/lone surrogate|cannot be encoded/i);
    expect(() => encodeUrl("ok \uDFFF", "full")).toThrowError(UrlToolError);
  });
});
