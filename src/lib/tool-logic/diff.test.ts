import { describe, expect, it } from "vitest";
import { DiffToolError, MAX_DIFF_LINES, diffLines, splitDiffLines } from "./diff";

describe("line diff logic", () => {
  it("marks identical text as unchanged", () => {
    const result = diffLines("alpha\nbeta", "alpha\nbeta");
    expect(result.changed).toBe(false);
    expect(result.additions).toBe(0);
    expect(result.deletions).toBe(0);
    expect(result.unchanged).toBe(2);
    expect(result.unified).toBe("");
    expect(result.lines).toEqual([
      { type: "equal", text: "alpha", oldLine: 1, newLine: 1 },
      { type: "equal", text: "beta", oldLine: 2, newLine: 2 },
    ]);
  });

  it("reports additions with new line numbers", () => {
    const result = diffLines("one\ntwo", "one\nmiddle\ntwo\nthree");
    expect(result.additions).toBe(2);
    expect(result.deletions).toBe(0);
    expect(result.changed).toBe(true);
    expect(result.lines.filter((line) => line.type === "add")).toEqual([
      { type: "add", text: "middle", newLine: 2 },
      { type: "add", text: "three", newLine: 4 },
    ]);
    expect(result.unchanged).toBe(2);
  });

  it("reports deletions with old line numbers", () => {
    const result = diffLines("one\ntwo\nthree", "one\nthree");
    expect(result.deletions).toBe(1);
    expect(result.additions).toBe(0);
    expect(result.lines.find((line) => line.type === "remove")).toEqual({
      type: "remove",
      text: "two",
      oldLine: 2,
    });
  });

  it("shows replacements as a removal followed by an addition", () => {
    const result = diffLines("a\nb", "a\nc");
    expect(result.lines.map((line) => line.type)).toEqual(["equal", "remove", "add"]);
    expect(result.additions).toBe(1);
    expect(result.deletions).toBe(1);
    expect(result.lines[1]).toMatchObject({ text: "b", oldLine: 2 });
    expect(result.lines[2]).toMatchObject({ text: "c", newLine: 2 });
  });

  it("produces a unified diff for changed text", () => {
    const result = diffLines("a\nb", "a\nc");
    expect(result.unified).toBe("--- original\n+++ changed\n@@ -1,2 +1,2 @@\n a\n-b\n+c\n");
  });

  it("handles empty inputs and pure additions or deletions", () => {
    const allAdded = diffLines("", "first\nsecond");
    expect(allAdded.additions).toBe(2);
    expect(allAdded.deletions).toBe(0);
    expect(allAdded.unified).toContain("@@ -0,0 +1,2 @@");

    const allRemoved = diffLines("first\nsecond", "");
    expect(allRemoved.deletions).toBe(2);
    expect(allRemoved.additions).toBe(0);
    expect(allRemoved.unified).toContain("@@ -1,2 +0,0 @@");

    const bothEmpty = diffLines("", "");
    expect(bothEmpty.changed).toBe(false);
    expect(bothEmpty.lines).toEqual([]);
    expect(bothEmpty.unified).toBe("");
  });

  it("normalizes CRLF and ignores one trailing newline", () => {
    expect(splitDiffLines("a\r\nb\rc")).toEqual(["a", "b", "c"]);
    expect(diffLines("a\r\nb\r\n", "a\nb").changed).toBe(false);
    expect(splitDiffLines("a\n\n")).toEqual(["a", ""]);
    expect(splitDiffLines("")).toEqual([]);
    expect(diffLines("a\n\n", "a").deletions).toBe(1);
  });

  it("keeps unicode and whitespace differences exact", () => {
    const result = diffLines("café 🚀", "cafe 🚀");
    expect(result.changed).toBe(true);
    expect(result.deletions).toBe(1);
    expect(result.additions).toBe(1);

    const spaces = diffLines("a b", "a  b");
    expect(spaces.changed).toBe(true);
  });

  it("handles a larger mixed change with common prefix and suffix", () => {
    const before = ["head", "a", "b", "c", "d", "tail"].join("\n");
    const after = ["head", "a", "x", "c", "d", "tail", "extra"].join("\n");
    const result = diffLines(before, after);
    expect(result.additions).toBe(2);
    expect(result.deletions).toBe(1);
    expect(result.lines[0]).toMatchObject({ type: "equal", text: "head", oldLine: 1, newLine: 1 });
    expect(result.lines[result.lines.length - 1]).toMatchObject({ type: "add", text: "extra" });
  });

  it("rejects inputs above the line limit", () => {
    const tooLong = Array.from({ length: MAX_DIFF_LINES + 1 }, (_, index) => `line ${index}`).join(
      "\n",
    );
    expect(() => diffLines(tooLong, "")).toThrowError(DiffToolError);
    expect(() => diffLines("", tooLong)).toThrowError(/2,000 lines/);
  });
});
