export type JsonIndent = 0 | 2 | 4 | "tab";

export interface JsonStats {
  type: string;
  keys: number;
  items: number;
  depth: number;
  nodes: number;
}

export interface JsonParsedResult {
  valid: true;
  value: unknown;
  stats: JsonStats;
}

export interface JsonInvalidResult {
  valid: false;
  error: string;
  line?: number;
  column?: number;
}

export type JsonValidationResult = JsonParsedResult | JsonInvalidResult;

export class JsonToolError extends Error {
  line?: number;
  column?: number;

  constructor(message: string, location?: { line?: number; column?: number }) {
    super(message);
    this.name = "JsonToolError";
    this.line = location?.line;
    this.column = location?.column;
  }
}

function positionToLineColumn(input: string, position: number): { line: number; column: number } {
  const safePosition = Math.max(0, Math.min(position, input.length));
  const before = input.slice(0, safePosition);
  const lines = before.split(/\r\n|\r|\n/);
  return {
    line: lines.length,
    column: lines[lines.length - 1].length + 1,
  };
}

export function getJsonErrorLocation(
  rawMessage: string,
  input: string,
): { line?: number; column?: number } {
  const lineColumn = rawMessage.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lineColumn) {
    return { line: Number(lineColumn[1]), column: Number(lineColumn[2]) };
  }

  const position = rawMessage.match(/position\s+(\d+)/i);
  if (position) {
    return positionToLineColumn(input, Number(position[1]));
  }

  return {};
}

export function cleanJsonErrorMessage(rawMessage: string): string {
  let message = rawMessage.replace(/^JSON\.parse:\s*/i, "").trim();

  message = message.replace(/\s+at position \d+.*$/i, "");
  message = message.replace(/\s+\(line \d+ column \d+\)\s*$/i, "");
  message = message.replace(/\s+at line \d+ column \d+ of the JSON data\s*$/i, "");

  const v8Snippet = message.match(/^(Unexpected token .+?), .* is not valid JSON$/s);
  if (v8Snippet) {
    message = v8Snippet[1];
  }

  return message || "Invalid JSON.";
}

export function parseJson(input: string): unknown {
  if (typeof input !== "string" || input.trim() === "") {
    throw new JsonToolError("Input is empty. Paste some JSON to continue.");
  }

  try {
    return JSON.parse(input) as unknown;
  } catch (error) {
    const raw = error instanceof Error ? error.message : "Invalid JSON.";
    throw new JsonToolError(cleanJsonErrorMessage(raw), getJsonErrorLocation(raw, input));
  }
}

export function sortJsonValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => sortJsonValue(item));
  }

  if (value !== null && typeof value === "object") {
    const source = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(source).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))) {
      sorted[key] = sortJsonValue(source[key]);
    }
    return sorted;
  }

  return value;
}

export function formatJson(
  input: string,
  options: { indent?: JsonIndent; sortKeys?: boolean } = {},
): string {
  const parsed = parseJson(input);
  const value = options.sortKeys ? sortJsonValue(parsed) : parsed;
  const indent = options.indent === undefined ? 2 : options.indent === "tab" ? "\t" : options.indent;
  return JSON.stringify(value, null, indent);
}

export function minifyJson(input: string): string {
  const parsed = parseJson(input);
  return JSON.stringify(parsed);
}

function jsonTypeOf(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}

export function getJsonStats(value: unknown): JsonStats {
  const stats: JsonStats = {
    type: jsonTypeOf(value),
    keys: 0,
    items: 0,
    depth: 0,
    nodes: 0,
  };

  const walk = (node: unknown, depth: number): void => {
    stats.nodes += 1;
    stats.depth = Math.max(stats.depth, depth);

    if (Array.isArray(node)) {
      stats.items += node.length;
      for (const item of node) walk(item, depth + 1);
      return;
    }

    if (node !== null && typeof node === "object") {
      const entries = Object.values(node as Record<string, unknown>);
      stats.keys += entries.length;
      for (const entry of entries) walk(entry, depth + 1);
    }
  };

  walk(value, 1);
  return stats;
}

export function validateJson(input: string): JsonValidationResult {
  try {
    const value = parseJson(input);
    return { valid: true, value, stats: getJsonStats(value) };
  } catch (error) {
    if (error instanceof JsonToolError) {
      return {
        valid: false,
        error: error.message,
        line: error.line,
        column: error.column,
      };
    }
    return { valid: false, error: "Invalid JSON." };
  }
}
