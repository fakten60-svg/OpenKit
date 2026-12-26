import { minify, syntax } from "csso";
import { byteLength } from "@/lib/utils";

export interface CssMinifyResult {
  code: string;
  bytesBefore: number;
  bytesAfter: number;
  savingsPercent: number;
}

export interface CssMinifyOptions {
  restructure?: boolean;
}

export class CssToolError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CssToolError";
  }
}

interface CssParseError {
  message?: string;
  rawMessage?: string;
  line?: number;
  column?: number;
}

type CssParser = (
  source: string,
  options?: { positions?: boolean; onParseError?: (error: CssParseError) => void },
) => unknown;

function describeParseError(error: CssParseError): string {
  const message = (error.message || error.rawMessage || "Unexpected syntax").replace(/\.$/, "");
  const location =
    typeof error.line === "number" && typeof error.column === "number"
      ? ` (line ${error.line}, column ${error.column})`
      : "";
  return `Invalid CSS: ${message}${location}.`;
}

export function minifyCss(input: string, options: CssMinifyOptions = {}): CssMinifyResult {
  if (typeof input !== "string" || input.trim() === "") {
    throw new CssToolError("Input is empty. Paste some CSS to minify.");
  }

  const parseErrors: CssParseError[] = [];
  const parse = syntax.parse as unknown as CssParser;

  try {
    parse(input, {
      positions: true,
      onParseError: (error) => parseErrors.push(error),
    });
  } catch (error) {
    const parseError = error as CssParseError;
    throw new CssToolError(describeParseError(parseError));
  }

  if (parseErrors.length > 0) {
    throw new CssToolError(describeParseError(parseErrors[0]));
  }

  let code: string;
  try {
    code = minify(input, { restructure: options.restructure ?? true }).css;
  } catch (error) {
    throw new CssToolError(describeParseError(error as CssParseError));
  }

  const bytesBefore = byteLength(input);
  const bytesAfter = byteLength(code);
  const savingsPercent = bytesBefore === 0 ? 0 : ((bytesBefore - bytesAfter) / bytesBefore) * 100;

  return {
    code,
    bytesBefore,
    bytesAfter,
    savingsPercent: Math.max(0, savingsPercent),
  };
}
