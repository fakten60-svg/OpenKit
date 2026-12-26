export interface TextStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  readingTimeMinutes: number;
  speakingTimeMinutes: number;
  uniqueWords: number;
}

export interface KeywordCount {
  word: string;
  count: number;
}

const FALLBACK_WORD_PATTERN = /[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu;

const STOP_WORDS = new Set([
  "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are",
  "aren", "as", "at", "be", "because", "been", "before", "being", "below", "between", "both",
  "but", "by", "can", "cannot", "could", "couldn", "did", "didn", "do", "does", "doesn", "doing",
  "don", "down", "during", "each", "few", "for", "from", "further", "had", "hadn", "has", "hasn",
  "have", "haven", "having", "he", "her", "here", "hers", "herself", "him", "himself", "his",
  "how", "i", "if", "in", "into", "is", "isn", "it", "its", "itself", "just", "let", "ll", "me",
  "more", "most", "mustn", "my", "myself", "no", "nor", "not", "now", "of", "off", "on", "once",
  "only", "or", "other", "ought", "our", "ours", "ourselves", "out", "over", "own", "re", "same",
  "shan", "she", "should", "shouldn", "so", "some", "such", "than", "that", "the", "their",
  "theirs", "them", "themselves", "then", "there", "these", "they", "this", "those", "through",
  "to", "too", "under", "until", "up", "ve", "very", "was", "wasn", "we", "were", "weren", "what",
  "when", "where", "which", "while", "who", "whom", "why", "will", "with", "won", "would",
  "wouldn", "you", "your", "yours", "yourself", "yourselves",
]);

export function getWords(text: string): string[] {
  if (!text) return [];

  if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "word" });
    const words: string[] = [];
    for (const segment of segmenter.segment(text)) {
      if (segment.isWordLike) words.push(segment.segment);
    }
    return words;
  }

  return text.match(FALLBACK_WORD_PATTERN) ?? [];
}

export function countWords(text: string): number {
  return getWords(text).length;
}

function countSentences(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;

  const candidates = trimmed.match(/[^.!?…\n]+(?:[.!?…]+|$)/g) ?? [];
  return candidates.filter((candidate) => countWords(candidate) > 0).length;
}

function countParagraphs(text: string): number {
  if (!text.trim()) return 0;
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean).length;
}

export function analyzeText(text: string): TextStats {
  const words = getWords(text);
  const wordCount = words.length;
  const lowercaseWords = words.map((word) => word.toLocaleLowerCase());

  return {
    words: wordCount,
    characters: Array.from(text).length,
    charactersNoSpaces: Array.from(text.replace(/\s/g, "")).length,
    sentences: countSentences(text),
    paragraphs: countParagraphs(text),
    lines: text.length === 0 ? 0 : text.split(/\r\n|\r|\n/).length,
    readingTimeMinutes: wordCount === 0 ? 0 : Math.max(1, Math.ceil(wordCount / 200)),
    speakingTimeMinutes: wordCount === 0 ? 0 : Math.max(1, Math.ceil(wordCount / 130)),
    uniqueWords: new Set(lowercaseWords).size,
  };
}

export function topKeywords(text: string, limit = 8): KeywordCount[] {
  const counts = new Map<string, number>();

  for (const rawWord of getWords(text)) {
    const word = rawWord.toLocaleLowerCase();
    if (word.length < 3) continue;
    if (/^\d+$/.test(word)) continue;
    if (STOP_WORDS.has(word)) continue;
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }

  return Array.from(counts, ([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))
    .slice(0, Math.max(0, limit));
}
