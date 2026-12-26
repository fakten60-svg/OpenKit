import { describe, expect, it } from "vitest";
import { filterTools } from "./search";
import {
  getCategory,
  getRelatedTools,
  getToolBySlug,
  toolCategories,
  tools,
} from "./tools";

describe("tool directory metadata and search", () => {
  it("contains 15 tools with unique slugs and complete metadata", () => {
    expect(tools).toHaveLength(15);
    expect(new Set(tools.map((tool) => tool.slug)).size).toBe(15);
    for (const tool of tools) {
      expect(tool.name.length).toBeGreaterThan(2);
      expect(tool.tagline.length).toBeGreaterThan(10);
      expect(tool.description.length).toBeGreaterThan(40);
      expect(tool.keywords.length).toBeGreaterThanOrEqual(5);
      expect(tool.tips).toHaveLength(3);
      expect(toolCategories.some((category) => category.id === tool.category)).toBe(true);
      expect(getToolBySlug(tool.slug)).toBe(tool);
    }
    expect(getToolBySlug("missing-tool")).toBeUndefined();
  });

  it("lists every category and tool", () => {
    expect(toolCategories.map((category) => category.id)).toEqual([
      "data",
      "encode",
      "generate",
      "text",
    ]);
    expect(getCategory("data").label).toBe("Data");
    const categoryIds = new Set(tools.map((tool) => tool.category));
    expect(categoryIds.size).toBe(4);
  });

  it("returns all tools for an empty query", () => {
    expect(filterTools(tools, "")).toHaveLength(15);
    expect(filterTools(tools, "   ")).toHaveLength(15);
  });

  it("finds tools by name, keyword, and description", () => {
    const json = filterTools(tools, "json");
    expect(json.slice(0, 2).map((tool) => tool.slug)).toEqual(["json-formatter", "json-validator"]);

    expect(filterTools(tools, "UUID").map((tool) => tool.slug)).toEqual(["uuid-generator"]);
    expect(filterTools(tools, "sha256").map((tool) => tool.slug)).toEqual(["hash-generator"]);
    expect(filterTools(tools, "base64 decode").map((tool) => tool.slug)).toEqual([
      "base64-encoder-decoder",
    ]);
    expect(filterTools(tools, "qr png").map((tool) => tool.slug)).toEqual(["qr-code-generator"]);
  });

  it("supports multi-word queries and case-insensitive search", () => {
    const results = filterTools(tools, "WORD reading");
    expect(results.map((tool) => tool.slug)).toContain("word-counter");
    expect(results.every((tool) => tool.slug === "word-counter")).toBe(true);
  });

  it("filters by category", () => {
    const textTools = filterTools(tools, "", "text");
    expect(textTools).toHaveLength(6);
    expect(textTools.every((tool) => tool.category === "text")).toBe(true);

    const encodeTools = filterTools(tools, "encode", "encode");
    expect(encodeTools.map((tool) => tool.slug).sort()).toEqual([
      "base64-encoder-decoder",
      "url-encoder-decoder",
    ]);
  });

  it("returns no results for unmatched queries", () => {
    expect(filterTools(tools, "zzzz-not-a-tool")).toEqual([]);
    expect(filterTools(tools, "uuid", "text")).toEqual([]);
  });

  it("suggests related tools from the same category first", () => {
    const related = getRelatedTools("json-formatter", 3);
    expect(related).toHaveLength(3);
    expect(related.every((tool) => tool.slug !== "json-formatter")).toBe(true);
    expect(related.slice(0, 2).every((tool) => tool.category === "data")).toBe(true);
    expect(getRelatedTools("missing", 3)).toEqual([]);
  });
});
