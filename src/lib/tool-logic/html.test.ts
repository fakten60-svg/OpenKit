import { describe, expect, it } from "vitest";
import { HtmlToolError, formatHtml } from "./html";

describe("HTML formatter logic", () => {
  it("indents nested block elements with two spaces", () => {
    const result = formatHtml("<div><p>Hello</p><section><span>world</span></section></div>");
    expect(result).toBe(
      "<div>\n  <p>Hello</p>\n  <section><span>world</span></section>\n</div>\n",
    );
  });

  it("supports four spaces and tabs", () => {
    const four = formatHtml("<main><h1>Title</h1><p>Text</p></main>", { indent: 4 });
    expect(four).toContain("\n    <h1>Title</h1>");

    const tabs = formatHtml("<main><h1>Title</h1><p>Text</p></main>", { indent: "tab" });
    expect(tabs).toContain("\n\t<h1>Title</h1>");
  });

  it("keeps inline markup and attributes intact", () => {
    const result = formatHtml('<p class="lead">Hello <strong>world</strong>!</p>');
    expect(result).toBe('<p class="lead">Hello <strong>world</strong>!</p>\n');
  });

  it("preserves script contents and lists", () => {
    const result = formatHtml("<ul><li>One</li><li>Two</li></ul><script>const x = 1;</script>");
    expect(result).toContain("<li>One</li>");
    expect(result).toContain("<script>");
    expect(result).toContain("const x = 1;");
  });

  it("rejects empty and oversized input", () => {
    expect(() => formatHtml("")).toThrowError(HtmlToolError);
    expect(() => formatHtml("   ")).toThrowError(/empty/i);
    expect(() => formatHtml("a".repeat(500_001))).toThrowError(/too large/i);
  });
});
