import { minify } from "terser";
import { byteLength } from "@/lib/utils";

export interface JsMinifyOptions {
  compress?: boolean;
  mangle?: boolean;
  module?: boolean;
}

export interface JsMinifyResult {
  code: string;
  bytesBefore: number;
  bytesAfter: number;
  savingsPercent: number;
}

export class JsToolError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "JsToolError";
  }
}

function describeTerserError(error: unknown): string {
  if (error && typeof error === "object") {
    const detail = error as { message?: string; line?: number; col?: number };
    const rawMessage = (detail.message || "Invalid JavaScript.").replace(/\.$/, "");
    const location =
      typeof detail.line === "number"
        ? ` (line ${detail.line}${typeof detail.col === "number" ? `, column ${detail.col + 1}` : ""})`
        : "";
    return `Invalid JavaScript: ${rawMessage}${location}.`;
  }
  return "Invalid JavaScript. Check your code and try again.";
}

export async function minifyJavaScript(
  input: string,
  options: JsMinifyOptions = {},
): Promise<JsMinifyResult> {
  if (typeof input !== "string" || input.trim() === "") {
    throw new JsToolError("Input is empty. Paste some JavaScript to minify.");
  }

  try {
    const result = await minify(input, {
      compress: options.compress ?? true,
      mangle: options.mangle ?? true,
      module: options.module ?? false,
      format: {
        comments: false,
      },
    });

    if (typeof result.code !== "string" || result.code.trim() === "") {
      throw new JsToolError("The minifier returned no code. Check that the input contains JavaScript.");
    }

    const bytesBefore = byteLength(input);
    const bytesAfter = byteLength(result.code);
    const savingsPercent = bytesBefore === 0 ? 0 : ((bytesBefore - bytesAfter) / bytesBefore) * 100;

    return {
      code: result.code,
      bytesBefore,
      bytesAfter,
      savingsPercent: Math.max(0, savingsPercent),
    };
  } catch (error) {
    if (error instanceof JsToolError) throw error;
    throw new JsToolError(describeTerserError(error));
  }
}
