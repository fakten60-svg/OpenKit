export type UrlScope = "component" | "full";

export class UrlToolError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UrlToolError";
  }
}

export function encodeUrl(input: string, scope: UrlScope = "component"): string {
  try {
    return scope === "component" ? encodeURIComponent(input) : encodeURI(input);
  } catch {
    throw new UrlToolError(
      "This text contains an incomplete Unicode character (a lone surrogate) and cannot be encoded.",
    );
  }
}

export function decodeUrl(input: string, scope: UrlScope = "component"): string {
  try {
    return scope === "component" ? decodeURIComponent(input) : decodeURI(input);
  } catch {
    throw new UrlToolError(
      "This input has invalid percent-encoding. Check for incomplete sequences such as '%' or '%E0%A4'.",
    );
  }
}
