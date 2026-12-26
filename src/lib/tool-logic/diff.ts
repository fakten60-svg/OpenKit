export const MAX_DIFF_LINES = 2000;

export type DiffLineType = "equal" | "add" | "remove";

export interface DiffLine {
  type: DiffLineType;
  text: string;
  oldLine?: number;
  newLine?: number;
}

export interface DiffResult {
  lines: DiffLine[];
  additions: number;
  deletions: number;
  unchanged: number;
  changed: boolean;
  unified: string;
}

export class DiffToolError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DiffToolError";
  }
}

function normalizeNewlines(text: string): string {
  return text.replace(/\r\n?/g, "\n");
}

export function splitDiffLines(text: string): string[] {
  const normalized = normalizeNewlines(text);
  if (normalized === "") return [];
  const withoutTrailingNewline = normalized.endsWith("\n") ? normalized.slice(0, -1) : normalized;
  return withoutTrailingNewline.split("\n");
}

function buildUnifiedHeader(oldCount: number, newCount: number): string {
  const oldRange = oldCount === 0 ? "0,0" : `1,${oldCount}`;
  const newRange = newCount === 0 ? "0,0" : `1,${newCount}`;
  return `--- original\n+++ changed\n@@ -${oldRange} +${newRange} @@\n`;
}

function prefixFor(type: DiffLineType): string {
  if (type === "add") return "+";
  if (type === "remove") return "-";
  return " ";
}

export function diffLines(oldText: string, newText: string): DiffResult {
  const oldLines = splitDiffLines(oldText);
  const newLines = splitDiffLines(newText);

  if (oldLines.length > MAX_DIFF_LINES || newLines.length > MAX_DIFF_LINES) {
    throw new DiffToolError(
      `This comparison is too large. Use at most ${MAX_DIFF_LINES.toLocaleString("en-US")} lines on each side.`,
    );
  }

  const rawLines: Array<{ type: DiffLineType; text: string }> = [];

  let prefix = 0;
  const shortest = Math.min(oldLines.length, newLines.length);
  while (prefix < shortest && oldLines[prefix] === newLines[prefix]) {
    rawLines.push({ type: "equal", text: oldLines[prefix] });
    prefix += 1;
  }

  let suffix = 0;
  while (
    suffix < shortest - prefix &&
    oldLines[oldLines.length - 1 - suffix] === newLines[newLines.length - 1 - suffix]
  ) {
    suffix += 1;
  }

  const middleOld = oldLines.slice(prefix, oldLines.length - suffix);
  const middleNew = newLines.slice(prefix, newLines.length - suffix);
  const rows = middleOld.length;
  const columns = middleNew.length;

  if (rows === 0 || columns === 0) {
    for (const line of middleOld) rawLines.push({ type: "remove", text: line });
    for (const line of middleNew) rawLines.push({ type: "add", text: line });
  } else {
    const width = columns + 1;
    const table = new Uint32Array((rows + 1) * width);

    for (let row = rows - 1; row >= 0; row -= 1) {
      for (let column = columns - 1; column >= 0; column -= 1) {
        table[row * width + column] =
          middleOld[row] === middleNew[column]
            ? table[(row + 1) * width + column + 1] + 1
            : Math.max(table[(row + 1) * width + column], table[row * width + column + 1]);
      }
    }

    let row = 0;
    let column = 0;
    while (row < rows && column < columns) {
      if (middleOld[row] === middleNew[column]) {
        rawLines.push({ type: "equal", text: middleOld[row] });
        row += 1;
        column += 1;
      } else if (table[(row + 1) * width + column] >= table[row * width + column + 1]) {
        rawLines.push({ type: "remove", text: middleOld[row] });
        row += 1;
      } else {
        rawLines.push({ type: "add", text: middleNew[column] });
        column += 1;
      }
    }
    while (row < rows) {
      rawLines.push({ type: "remove", text: middleOld[row] });
      row += 1;
    }
    while (column < columns) {
      rawLines.push({ type: "add", text: middleNew[column] });
      column += 1;
    }
  }

  for (let index = oldLines.length - suffix; index < oldLines.length; index += 1) {
    rawLines.push({ type: "equal", text: oldLines[index] });
  }

  let oldLineNumber = 1;
  let newLineNumber = 1;
  let additions = 0;
  let deletions = 0;
  let unchanged = 0;

  const lines: DiffLine[] = rawLines.map((line) => {
    if (line.type === "equal") {
      unchanged += 1;
      const numbered = { ...line, oldLine: oldLineNumber, newLine: newLineNumber };
      oldLineNumber += 1;
      newLineNumber += 1;
      return numbered;
    }
    if (line.type === "remove") {
      deletions += 1;
      const numbered = { ...line, oldLine: oldLineNumber };
      oldLineNumber += 1;
      return numbered;
    }
    additions += 1;
    const numbered = { ...line, newLine: newLineNumber };
    newLineNumber += 1;
    return numbered;
  });

  const changed = additions > 0 || deletions > 0;
  const unified = changed
    ? `${buildUnifiedHeader(oldLines.length, newLines.length)}${lines
        .map((line) => `${prefixFor(line.type)}${line.text}`)
        .join("\n")}\n`
    : "";

  return { lines, additions, deletions, unchanged, changed, unified };
}
