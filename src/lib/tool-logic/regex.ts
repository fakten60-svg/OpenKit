export interface RegexMatch {
  index: number;
  end: number;
  value: string;
  groups: Array<string | undefined>;
  namedGroups?: Record<string, string | undefined>;
}

export interface RegexResult {
  valid: boolean;
  error?: string;
  matches: RegexMatch[];
  truncated: boolean;
}

export interface HighlightSegment {
  text: string;
  matchIndex: number | null;
}

export const MAX_REGEX_MATCHES = 500;

export function validateRegex(pattern: string, flags: string): string | null {
  try {
    new RegExp(pattern, flags);
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : "Invalid regular expression.";
  }
}

function advanceZeroLength(text: string, index: number, unicode: boolean): number {
  if (index >= text.length) return index + 1;
  if (unicode) {
    const codePoint = text.codePointAt(index);
    return index + (codePoint !== undefined && codePoint > 0xffff ? 2 : 1);
  }
  return index + 1;
}

export function runRegex(
  pattern: string,
  flags: string,
  text: string,
  options: { maxMatches?: number } = {},
): RegexResult {
  const error = validateRegex(pattern, flags);
  if (error) return { valid: false, error, matches: [], truncated: false };

  const maxMatches = Math.max(1, options.maxMatches ?? MAX_REGEX_MATCHES);
  const effectiveFlags = flags.includes("g") ? flags : `${flags}g`;
  const regex = new RegExp(pattern, effectiveFlags);
  const unicode = effectiveFlags.includes("u") || effectiveFlags.includes("v");
  const matches: RegexMatch[] = [];
  let truncated = false;

  try {
    while (true) {
      const match = regex.exec(text);
      if (!match) break;

      if (matches.length >= maxMatches) {
        truncated = true;
        break;
      }

      matches.push({
        index: match.index,
        end: match.index + match[0].length,
        value: match[0],
        groups: match.slice(1),
        namedGroups: match.groups ? { ...match.groups } : undefined,
      });

      if (match[0].length === 0) {
        regex.lastIndex = advanceZeroLength(text, regex.lastIndex, unicode);
      }
    }
  } catch (execError) {
    return {
      valid: false,
      error: execError instanceof Error ? execError.message : "Could not run this regular expression.",
      matches: [],
      truncated: false,
    };
  }

  return { valid: true, matches, truncated };
}

export function buildHighlightSegments(text: string, matches: RegexMatch[]): HighlightSegment[] {
  const segments: HighlightSegment[] = [];
  let cursor = 0;

  matches.forEach((match, matchIndex) => {
    if (match.value.length === 0) return;
    if (match.index < cursor) return;

    if (match.index > cursor) {
      segments.push({ text: text.slice(cursor, match.index), matchIndex: null });
    }
    segments.push({ text: match.value, matchIndex });
    cursor = match.end;
  });

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), matchIndex: null });
  }

  return segments;
}
