import { describe, expect, it } from "vitest";
import { buildHighlightSegments, runRegex, validateRegex } from "./regex";

describe("Regex tester logic", () => {
  it("finds every match and captures groups", () => {
    const text = "Dev: dev@example.com, Sales: sales@example.org";
    const result = runRegex("(\\w+)@([\\w.]+)", "i", text);

    expect(result.valid).toBe(true);
    expect(result.truncated).toBe(false);
    expect(result.matches).toHaveLength(2);
    expect(result.matches[0]).toMatchObject({
      value: "dev@example.com",
      index: 5,
      groups: ["dev", "example.com"],
    });
    expect(result.matches[1]).toMatchObject({
      value: "sales@example.org",
      groups: ["sales", "example.org"],
    });
    expect(result.matches[1].index).toBe(text.indexOf("sales@example.org"));
  });

  it("exposes named groups", () => {
    const result = runRegex("(?<user>\\w+)=(?<value>\\d+)", "", "a=1 b=22");
    expect(result.matches).toHaveLength(2);
    expect(result.matches[0].namedGroups).toEqual({ user: "a", value: "1" });
    expect(result.matches[1].namedGroups).toEqual({ user: "b", value: "22" });
    expect(result.matches[0].groups).toEqual(["a", "1"]);
  });

  it("returns an empty match list when nothing matches", () => {
    const result = runRegex("z+", "g", "abc");
    expect(result.valid).toBe(true);
    expect(result.matches).toEqual([]);
    expect(result.truncated).toBe(false);
  });

  it("supports the unicode and multiline flags", () => {
    const unicode = runRegex("\\p{Script=Greek}+", "gu", "αβγ and δεζ");
    expect(unicode.matches.map((match) => match.value)).toEqual(["αβγ", "δεζ"]);

    const multiline = runRegex("^\\w+", "gm", "one\ntwo\nthree");
    expect(multiline.matches.map((match) => match.value)).toEqual(["one", "two", "three"]);
  });

  it("terminates on zero-length matches", () => {
    const result = runRegex("a*", "", "ba");
    expect(result.valid).toBe(true);
    expect(result.matches.map((match) => ({ value: match.value, index: match.index }))).toEqual([
      { value: "", index: 0 },
      { value: "a", index: 1 },
      { value: "", index: 2 },
    ]);
  });

  it("reports invalid patterns and flags", () => {
    const invalidPattern = runRegex("([a-z]", "", "abc");
    expect(invalidPattern.valid).toBe(false);
    expect(invalidPattern.error).toBeTruthy();
    expect(invalidPattern.matches).toEqual([]);

    expect(validateRegex("abc", "gg")).toMatch(/duplicate|invalid/i);
    expect(validateRegex("abc", "gim")).toBeNull();
  });

  it("stops at the match limit and marks the result as truncated", () => {
    const result = runRegex("a", "g", "aaaaa", { maxMatches: 2 });
    expect(result.matches).toHaveLength(2);
    expect(result.truncated).toBe(true);
  });

  it("builds highlight segments and skips empty matches", () => {
    const result = runRegex("o", "", "Hello world");
    const segments = buildHighlightSegments("Hello world", result.matches);
    expect(segments).toEqual([
      { text: "Hell", matchIndex: null },
      { text: "o", matchIndex: 0 },
      { text: " w", matchIndex: null },
      { text: "o", matchIndex: 1 },
      { text: "rld", matchIndex: null },
    ]);

    const emptyMatches = runRegex("^", "", "abc");
    expect(buildHighlightSegments("abc", emptyMatches.matches)).toEqual([
      { text: "abc", matchIndex: null },
    ]);
  });
});
