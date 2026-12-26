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
  it("contains 20 tools with unique slugs and complete metadata", () => {
    expect(tools).toHaveLength(20);
    expect(new Set(tools.map((tool) => tool.slug)).size).toBe(20);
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
    expect(filterTools(tools, "")).toHaveLength(20);
    expect(filterTools(tools, "   ")).toHaveLength(20);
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
    expect(filterTools(tools, "snake_case").map((tool) => tool.slug)).toEqual(["text-case-converter"]);
    expect(filterTools(tools, "unified diff").map((tool) => tool.slug)).toEqual(["diff-checker"]);
    expect(filterTools(tools, "contrast").map((tool) => tool.slug)).toEqual(["color-converter"]);
    expect(filterTools(tools, "chmod").map((tool) => tool.slug)).toEqual([
      "unix-permissions-converter",
    ]);
    expect(filterTools(tools, "entities").map((tool) => tool.slug)).toEqual([
      "html-entity-encoder-decoder",
    ]);
  });

  it("supports multi-word queries and case-insensitive search", () => {
    const results = filterTools(tools, "WORD reading");
    expect(results.map((tool) => tool.slug)).toContain("word-counter");
    expect(results.every((tool) => tool.slug === "word-counter")).toBe(true);
  });

  it("filters by category", () => {
    const textTools = filterTools(tools, "", "text");
    expect(textTools).toHaveLength(8);
    expect(textTools.every((tool) => tool.category === "text")).toBe(true);

    const encodeTools = filterTools(tools, "encode", "encode");
    expect(encodeTools.map((tool) => tool.slug).sort()).toEqual([
      "base64-encoder-decoder",
      "html-entity-encoder-decoder",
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
