import { describe, expect, it } from "vitest";
import { getMarkdownStats, renderMarkdown, renderSafeMarkdown } from "./markdown";

describe("Markdown preview logic", () => {
  it("renders common Markdown elements", () => {
    const html = renderSafeMarkdown("# Hello\n\nSome **bold** text and *italic* text.");
    expect(html).toContain("<h1");
    expect(html).toContain("Hello</h1>");
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain("<em>italic</em>");
  });

  it("supports GitHub-flavored tables and task lists", () => {
    const table = renderSafeMarkdown("| A | B |\n| --- | --- |\n| 1 | 2 |");
    expect(table).toContain("<table>");
    expect(table).toContain("<th>A</th>");
    expect(table).toContain("<td>2</td>");

    const tasks = renderSafeMarkdown("- [x] Done\n- [ ] Todo");
    expect(tasks).toContain('type="checkbox"');
    expect(tasks).toContain("checked");
  });

  it("renders fenced code blocks and line breaks", () => {
    const html = renderSafeMarkdown("```ts\nconst x = 1;\n```\n\nline one\nline two");
    expect(html).toContain("<pre>");
    expect(html).toContain("<code");
    expect(html).toContain("const x = 1;");
    expect(html).toContain("<br");
  });

  it("sanitizes scripts, event handlers, and dangerous links", () => {
    const dirty = [
      "<script>alert('xss')</script>",
      "",
      '<img src="x" onerror="alert(1)">',
      "",
      "[click](javascript:alert(1))",
      "",
      '<a href="javascript:alert(1)">bad link</a>',
      "",
      '<div onclick="steal()">safe text</div>',
    ].join("\n");

    const clean = renderSafeMarkdown(dirty);
    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("onerror");
    expect(clean).not.toContain("onclick");
    expect(clean).not.toContain("javascript:");
    expect(clean).toContain("safe text");
  });

  it("returns an empty string for empty input", () => {
    expect(renderMarkdown("")).toBe("");
    expect(renderSafeMarkdown("")).toBe("");
  });

  it("computes preview stats", () => {
    const stats = getMarkdownStats("# Title\n\nOne two three.\n");
    expect(stats.words).toBe(4);
    expect(stats.lines).toBe(4);
    expect(stats.characters).toBe(24);
    expect(stats.readingTimeMinutes).toBe(1);
  });
});
