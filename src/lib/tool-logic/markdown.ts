import DOMPurify from "isomorphic-dompurify";
import { marked } from "marked";
import { analyzeText } from "./word";

export interface MarkdownStats {
  words: number;
  characters: number;
  lines: number;
  readingTimeMinutes: number;
}

export function renderMarkdown(markdown: string): string {
  const html = marked.parse(markdown, {
    async: false,
    gfm: true,
    breaks: true,
  });
  return typeof html === "string" ? html : "";
}

export function renderSafeMarkdown(markdown: string): string {
  const rawHtml = renderMarkdown(markdown);
  return DOMPurify.sanitize(rawHtml, {
    USE_PROFILES: { html: true },
  });
}

export function getMarkdownStats(markdown: string): MarkdownStats {
  const analysis = analyzeText(markdown);
  return {
    words: analysis.words,
    characters: analysis.characters,
    lines: analysis.lines,
    readingTimeMinutes: analysis.readingTimeMinutes,
  };
}
