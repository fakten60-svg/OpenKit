import { html_beautify } from "js-beautify/js/lib/beautify-html.js";

export type HtmlIndent = 2 | 4 | "tab";

export const MAX_HTML_LENGTH = 500_000;

export class HtmlToolError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "HtmlToolError";
  }
}

export function formatHtml(input: string, options: { indent?: HtmlIndent } = {}): string {
  if (typeof input !== "string" || input.trim() === "") {
    throw new HtmlToolError("Input is empty. Paste some HTML to format.");
  }

  if (input.length > MAX_HTML_LENGTH) {
    throw new HtmlToolError("This HTML is too large. The limit is 500,000 characters.");
  }

  const indent = options.indent ?? 2;

  try {
    const formatted = html_beautify(input, {
      indent_size: indent === "tab" ? 4 : indent,
      indent_char: indent === "tab" ? "\t" : " ",
      indent_with_tabs: indent === "tab",
      wrap_line_length: 0,
      end_with_newline: true,
      preserve_newlines: true,
      max_preserve_newlines: 2,
      extra_liners: [],
    });

    if (!formatted.trim()) {
      throw new HtmlToolError("Could not format this HTML. Check that it contains valid markup.");
    }

    return formatted;
  } catch (error) {
    if (error instanceof HtmlToolError) throw error;
    throw new HtmlToolError("Could not format this HTML. Check for broken tags or text.");
  }
}
