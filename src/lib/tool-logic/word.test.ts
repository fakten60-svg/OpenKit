import { describe, expect, it } from "vitest";
import { analyzeText, countWords, getWords, topKeywords } from "./word";

const SAMPLE =
  "The quick brown fox jumps over the lazy dog. The fox runs fast!\n\nSecond paragraph here.";

describe("Word counter logic", () => {
  it("counts words in plain text", () => {
    expect(countWords("Hello, world!")).toBe(2);
    expect(countWords("one two three four five")).toBe(5);
    expect(countWords("")).toBe(0);
    expect(countWords("   \n\t  ")).toBe(0);
    expect(getWords("DevKit makes tools.")).toEqual(["DevKit", "makes", "tools"]);
  });

  it("uses one deterministic word pattern for symbols, hyphens, and apostrophes", () => {
    expect(getWords("well-known don't stop a_b c—d")).toEqual([
      "well-known",
      "don't",
      "stop",
      "a",
      "b",
      "c",
      "d",
    ]);
    expect(countWords("const greet = (name) => `Hello, ${name}!`;")).toBe(5);
  });

  it("analyzes words, characters, sentences, paragraphs, and lines", () => {
    const stats = analyzeText(SAMPLE);
    expect(stats.words).toBe(16);
    expect(stats.characters).toBe(Array.from(SAMPLE).length);
    expect(stats.charactersNoSpaces).toBe(Array.from(SAMPLE.replace(/\s/g, "")).length);
    expect(stats.sentences).toBe(3);
    expect(stats.paragraphs).toBe(2);
    expect(stats.lines).toBe(3);
    expect(stats.uniqueWords).toBe(13);
    expect(stats.readingTimeMinutes).toBe(1);
    expect(stats.speakingTimeMinutes).toBe(1);
  });

  it("returns zero stats for empty text", () => {
    expect(analyzeText("")).toEqual({
      words: 0,
      characters: 0,
      charactersNoSpaces: 0,
      sentences: 0,
      paragraphs: 0,
      lines: 0,
      readingTimeMinutes: 0,
      speakingTimeMinutes: 0,
      uniqueWords: 0,
    });
  });

  it("estimates reading and speaking time for long text", () => {
    const longText = Array.from({ length: 450 }, () => "word").join(" ");
    const stats = analyzeText(longText);
    expect(stats.words).toBe(450);
    expect(stats.readingTimeMinutes).toBe(3);
    expect(stats.speakingTimeMinutes).toBe(4);
    expect(stats.sentences).toBe(1);
  });

  it("counts Unicode characters as single characters", () => {
    const stats = analyzeText("🚀 hi");
    expect(stats.characters).toBe(4);
    expect(stats.charactersNoSpaces).toBe(3);
    expect(stats.words).toBe(1);
  });

  it("finds top keywords and ignores stop words", () => {
    const keywords = topKeywords("apple banana apple cherry banana apple the and of to");
    expect(keywords[0]).toEqual({ word: "apple", count: 3 });
    expect(keywords[1]).toEqual({ word: "banana", count: 2 });
    expect(keywords.some((keyword) => keyword.word === "the")).toBe(false);
    expect(topKeywords("apple banana cherry", 2)).toHaveLength(2);
  });
});
