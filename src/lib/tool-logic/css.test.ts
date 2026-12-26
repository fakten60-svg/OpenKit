import { describe, expect, it } from "vitest";
import { CssToolError, minifyCss } from "./css";

describe("CSS minifier logic", () => {
  it("removes comments, whitespace, and redundant values", () => {
    const result = minifyCss(
      "/* card styles */\n.card {\n  color: red;\n  margin: 0px 0px 0px 0px;\n  padding: 10px 20px;\n}",
    );
    expect(result.code).toBe(".card{color:red;margin:0;padding:10px 20px}");
    expect(result.bytesBefore).toBeGreaterThan(result.bytesAfter);
    expect(result.savingsPercent).toBeGreaterThan(0);
    expect(result.savingsPercent).toBeLessThanOrEqual(100);
  });

  it("minifies media queries", () => {
    const result = minifyCss("@media (max-width: 600px) { .nav { display: none; } }");
    expect(result.code).toBe("@media (max-width:600px){.nav{display:none}}");
  });

  it("keeps string content and Unicode intact", () => {
    const result = minifyCss('.note::before { content: "héllo   world"; }');
    expect(result.code).toContain('content:"héllo   world"');
  });

  it("calculates savings by UTF-8 bytes", () => {
    const result = minifyCss(".box { color: blue; }");
    expect(result.bytesAfter).toBe(Buffer.byteLength(result.code, "utf8"));
    expect(result.bytesBefore).toBe(Buffer.byteLength(".box { color: blue; }", "utf8"));
    expect(result.savingsPercent).toBeCloseTo(
      ((result.bytesBefore - result.bytesAfter) / result.bytesBefore) * 100,
      5,
    );
  });

  it("reports syntax errors with a location", () => {
    expect(() => minifyCss("a { color red; }")).toThrowError(CssToolError);
    try {
      minifyCss("a { color red; }");
    } catch (error) {
      expect(error).toBeInstanceOf(CssToolError);
      expect((error as Error).message).toMatch(/Invalid CSS/i);
      expect((error as Error).message).toMatch(/line 1/i);
    }
  });

  it("rejects empty input", () => {
    expect(() => minifyCss("")).toThrowError(CssToolError);
    expect(() => minifyCss("   \n ")).toThrowError(/empty/i);
  });
});
