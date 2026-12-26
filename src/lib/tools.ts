export type ToolCategory = "data" | "encode" | "generate" | "text";
export type ToolCategoryFilter = ToolCategory | "all";

export type ToolIconName =
  | "braces"
  | "shield-check"
  | "fingerprint"
  | "binary"
  | "qr-code"
  | "regex"
  | "file-text"
  | "code"
  | "paintbrush"
  | "file-code"
  | "key-round"
  | "clock"
  | "link"
  | "type"
  | "hash"
  | "case-sensitive"
  | "file-diff"
  | "palette"
  | "terminal"
  | "code-xml";

export interface ToolDefinition {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: ToolCategory;
  icon: ToolIconName;
  keywords: string[];
  tips: string[];
}

export interface ToolCategoryDefinition {
  id: ToolCategory;
  label: string;
  shortLabel: string;
  description: string;
}

export const toolCategories: ToolCategoryDefinition[] = [
  {
    id: "data",
    label: "Data",
    shortLabel: "Data",
    description: "Inspect, validate, and convert structured data.",
  },
  {
    id: "encode",
    label: "Encode & hash",
    shortLabel: "Encode",
    description: "Move text between formats and create digests.",
  },
  {
    id: "generate",
    label: "Generate",
    shortLabel: "Generate",
    description: "Create identifiers and scannable codes.",
  },
  {
    id: "text",
    label: "Text & code",
    shortLabel: "Text & code",
    description: "Write, check, format, and shrink text and code.",
  },
];

export const tools: ToolDefinition[] = [
  {
    slug: "json-formatter",
    name: "JSON Formatter",
    tagline: "Format, validate, and minify JSON with clear error messages.",
    description:
      "Paste JSON to format it with your preferred indentation, sort keys, or compress it to a single line. DevKit checks the syntax in your browser and shows where an error is.",
    category: "data",
    icon: "braces",
    keywords: ["json", "formatter", "beautify", "pretty print", "minify", "sort keys", "validate"],
    tips: [
      "Choose two spaces, four spaces, or tabs.",
      "Turn on Sort keys to order object keys alphabetically at every level.",
      "Formatting happens in your browser. Nothing is uploaded.",
    ],
  },
  {
    slug: "json-validator",
    name: "JSON Validator",
    tagline: "Check JSON syntax and get the exact error location.",
    description:
      "Validate JSON as you type. See a clear error with line and column, or get a quick summary of the structure, size, and depth of valid JSON.",
    category: "data",
    icon: "shield-check",
    keywords: ["json", "validator", "validate", "linter", "syntax", "check", "error"],
    tips: [
      "Validation runs while you type.",
      "Line and column numbers help you find the problem fast.",
      "Open the JSON Formatter to pretty-print valid JSON.",
    ],
  },
  {
    slug: "uuid-generator",
    name: "UUID Generator",
    tagline: "Generate secure, random UUID v4 values in bulk.",
    description:
      "Create one or many RFC 4122 version 4 UUIDs with your browser's secure random generator. Choose uppercase letters or remove hyphens for systems that need it.",
    category: "generate",
    icon: "fingerprint",
    keywords: ["uuid", "guid", "v4", "random", "id", "identifier", "generator"],
    tips: [
      "UUID v4 values use 122 random bits.",
      "Generate up to 100 values at once.",
      "Copy one value or copy the full list.",
    ],
  },
  {
    slug: "base64-encoder-decoder",
    name: "Base64 Encoder / Decoder",
    tagline: "Encode and decode Base64 text with full UTF-8 support.",
    description:
      "Convert text to Base64 or decode Base64 back to readable text. Emoji and non-Latin characters work correctly, and URL-safe encoding is one click away.",
    category: "encode",
    icon: "binary",
    keywords: ["base64", "encode", "decode", "base64url", "binary", "text", "converter"],
    tips: [
      "UTF-8 text, including emoji, is handled correctly.",
      "URL-safe mode replaces + and / and removes padding.",
      "Decoding accepts both standard and URL-safe input.",
    ],
  },
  {
    slug: "qr-code-generator",
    name: "QR Code Generator",
    tagline: "Create custom QR codes and download them as PNG.",
    description:
      "Turn any text or link into a QR code. Pick the size, error correction level, colors, and margin, then download a crisp PNG. Everything is generated in your browser.",
    category: "generate",
    icon: "qr-code",
    keywords: ["qr", "qrcode", "generator", "png", "link", "barcode", "scan"],
    tips: [
      "Keep strong contrast between the code and the background.",
      "Higher error correction survives more damage but fits less data.",
      "Test the code with your phone before you print it.",
    ],
  },
  {
    slug: "regex-tester",
    name: "Regex Tester",
    tagline: "Test regular expressions and inspect every match live.",
    description:
      "Write a regular expression, toggle flags, and see matches highlighted as you type. Inspect match indexes, capture groups, and named groups without sending your data anywhere.",
    category: "text",
    icon: "regex",
    keywords: ["regex", "regexp", "regular expression", "tester", "match", "pattern", "flags"],
    tips: [
      "Matches update as you type.",
      "Capture groups and named groups appear under each match.",
      "Results stop after 500 matches to keep the page fast.",
    ],
  },
  {
    slug: "markdown-preview",
    name: "Markdown Preview",
    tagline: "Write Markdown and see a clean, safe preview instantly.",
    description:
      "Edit Markdown and preview headings, lists, tables, code blocks, and task lists side by side. HTML is sanitized before it reaches the preview, so pasted scripts cannot run.",
    category: "text",
    icon: "file-text",
    keywords: ["markdown", "md", "preview", "viewer", "editor", "readme", "gfm"],
    tips: [
      "GitHub-flavored tables and task lists are supported.",
      "Raw HTML is sanitized before it is shown.",
      "Copy the rendered HTML to use it in your project.",
    ],
  },
  {
    slug: "html-formatter",
    name: "HTML Formatter",
    tagline: "Indent messy HTML into clean, readable markup.",
    description:
      "Paste minified or untidy HTML and get properly indented markup with two spaces, four spaces, or tabs. Inline elements and script or style blocks stay intact.",
    category: "text",
    icon: "code",
    keywords: ["html", "formatter", "beautify", "pretty print", "indent", "markup"],
    tips: [
      "Inline tags such as <span> and <a> stay on one line.",
      "Choose tabs or spaces to match your project.",
      "Download the result as an .html file.",
    ],
  },
  {
    slug: "css-minifier",
    name: "CSS Minifier",
    tagline: "Compress CSS and see exactly how many bytes you save.",
    description:
      "Minify CSS by removing whitespace, comments, and redundant values. DevKit reports the size before and after, plus the percentage saved.",
    category: "text",
    icon: "paintbrush",
    keywords: ["css", "minify", "minifier", "compress", "optimize", "stylesheet", "size"],
    tips: [
      "Comments and extra whitespace are removed.",
      "Redundant values such as 0px are shortened when it is safe.",
      "Unsupported or broken syntax is reported with line and column.",
    ],
  },
  {
    slug: "javascript-minifier",
    name: "JavaScript Minifier",
    tagline: "Shrink JavaScript with Terser, right in your browser.",
    description:
      "Minify modern JavaScript with Terser. Remove comments and whitespace, compress expressions, and mangle local names. See the size reduction instantly.",
    category: "text",
    icon: "file-code",
    keywords: ["javascript", "js", "minify", "minifier", "compress", "terser", "uglify", "optimize"],
    tips: [
      "Turn off Mangle if you rely on function or variable names.",
      "Use the module format for import and export syntax.",
      "The minifier reports syntax errors with line and column.",
    ],
  },
  {
    slug: "jwt-decoder",
    name: "JWT Decoder",
    tagline: "Inspect JWT header, payload, and claims without sending a token.",
    description:
      "Decode a JSON Web Token to read its header, payload, and time claims. DevKit never verifies the signature, so treat the decoded values as untrusted until your server checks them.",
    category: "data",
    icon: "key-round",
    keywords: ["jwt", "json web token", "decode", "token", "auth", "claims", "bearer"],
    tips: [
      "Decoding does not prove that a token is valid or authentic.",
      "Expired and not-yet-valid claims are marked clearly.",
      "Tokens are decoded locally and never leave the page.",
    ],
  },
  {
    slug: "timestamp-converter",
    name: "Timestamp Converter",
    tagline: "Convert Unix timestamps to dates and dates to timestamps.",
    description:
      "Turn Unix timestamps in seconds or milliseconds into local time, UTC, and ISO 8601. Or pick a date and time to get its Unix timestamp. Relative times make old and future dates easy to read.",
    category: "data",
    icon: "clock",
    keywords: ["timestamp", "unix", "epoch", "date", "time", "iso", "converter"],
    tips: [
      "Auto mode treats values of 100 billion or more as milliseconds.",
      "Negative timestamps are valid and mean dates before 1970.",
      "Local time uses your device's time zone.",
    ],
  },
  {
    slug: "color-converter",
    name: "Color Converter",
    tagline: "Convert HEX, RGB, HSL, and HSV colors and check contrast.",
    description:
      "Enter a color in HEX, RGB, or HSL and see it as HEX, RGB, HSL, and HSV. Check WCAG contrast against white and black before you ship a palette. Parsing and math run in your browser.",
    category: "data",
    icon: "palette",
    keywords: ["color", "colour", "hex", "rgb", "hsl", "hsv", "contrast", "wcag", "converter"],
    tips: [
      "Alpha values appear in 8-digit HEX, rgba(), and hsla() output.",
      "Contrast targets are 4.5:1 for normal text (AA) and 3:1 for large text (AA).",
      "Alpha is blended over the background before contrast is measured.",
    ],
  },
  {
    slug: "url-encoder-decoder",
    name: "URL Encoder / Decoder",
    tagline: "Encode or decode URLs and query components safely.",
    description:
      "Percent-encode text for URLs or decode encoded links back to readable text. Use component mode for query values and full URL mode to keep reserved characters.",
    category: "encode",
    icon: "link",
    keywords: ["url", "uri", "encode", "decode", "percent", "percent-encoding", "query", "escape"],
    tips: [
      "Component mode encodes characters such as &, =, ? and /.",
      "Full URL mode keeps the reserved characters used by URL structure.",
      "Spaces become %20, not plus signs.",
    ],
  },
  {
    slug: "word-counter",
    name: "Word Counter",
    tagline: "Count words, characters, sentences, and reading time live.",
    description:
      "Paste or write text to get instant counts for words, characters, sentences, paragraphs, and reading time. See your most used keywords while you type.",
    category: "text",
    icon: "type",
    keywords: ["word", "count", "counter", "characters", "text", "sentences", "reading time", "keywords"],
    tips: [
      "Counts update as you type.",
      "Common English stop words are left out of keywords.",
      "Reading time assumes 200 words per minute.",
    ],
  },
  {
    slug: "text-case-converter",
    name: "Text Case Converter",
    tagline: "Convert phrases and identifiers between nine text cases.",
    description:
      "Turn a phrase or identifier into camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, Title Case, Sentence case, lower case, or UPPER CASE. All nine styles update as you type in your browser.",
    category: "text",
    icon: "case-sensitive",
    keywords: ["text", "case", "camelcase", "pascalcase", "snake_case", "kebab-case", "title case", "convert"],
    tips: [
      "Spaces, hyphens, and underscores are replaced by the separator of the chosen style.",
      "camelCase, PascalCase, and acronyms such as XMLHttpRequest are split into words.",
      "lower case and UPPER CASE keep punctuation as written.",
    ],
  },
  {
    slug: "diff-checker",
    name: "Diff Checker",
    tagline: "Compare two texts line by line and see exactly what changed.",
    description:
      "Paste an original text and a changed text to get a line-by-line comparison. Added and removed lines are highlighted with line numbers, and you can copy or download the result as a unified diff.",
    category: "text",
    icon: "file-diff",
    keywords: ["diff", "compare", "text diff", "difference", "changes", "patch", "unified diff"],
    tips: [
      "Line endings (CRLF and LF) and a single trailing newline are ignored.",
      "Comparisons accept up to 2,000 lines on each side to stay responsive.",
      "Copy or download the unified diff to share the changes as a patch.",
    ],
  },
  {
    slug: "hash-generator",
    name: "Hash Generator",
    tagline: "Generate MD5, SHA-1, SHA-2, and SHA-3 hashes locally.",
    description:
      "Hash any text with MD5, SHA-1, SHA-256, SHA-384, SHA-512, or SHA3-256. Hashes are computed in your browser as UTF-8 bytes and update as you type.",
    category: "encode",
    icon: "hash",
    keywords: ["hash", "md5", "sha1", "sha256", "sha512", "sha3", "checksum", "digest"],
    tips: [
      "MD5 and SHA-1 are not safe for passwords or signatures.",
      "The same text always produces the same hash.",
      "Input is hashed as UTF-8 bytes.",
    ],
  },
  {
    slug: "html-entity-encoder-decoder",
    name: "HTML Entity Encoder / Decoder",
    tagline: "Escape special characters as HTML entities or decode them back.",
    description:
      "Escape characters such as <, >, &, and quotes for safe HTML output, or decode entity-encoded text back to readable characters. Choose basic escaping, named entities, or decimal numeric references.",
    category: "encode",
    icon: "code-xml",
    keywords: ["html", "entity", "entities", "escape", "unescape", "encode", "decode", "amp", "nbsp"],
    tips: [
      "Basic mode escapes only & < > \" and '.",
      "Named mode uses common named entities and decimal codes for other characters.",
      "Unknown named entities stay unchanged. Invalid numeric codes become the replacement character.",
    ],
  },
  {
    slug: "unix-permissions-converter",
    name: "Unix Permissions Converter",
    tagline: "Convert chmod octal modes and rwxr-xr-x symbols in both directions.",
    description:
      "Translate Unix file permissions between octal modes such as 755 or 4755 and symbolic forms such as rwxr-xr-x or rwsr-xr-x. See owner, group, other, and special bits, then copy the chmod command.",
    category: "encode",
    icon: "terminal",
    keywords: ["unix", "linux", "chmod", "permissions", "octal", "symbolic", "rwx", "setuid", "sticky"],
    tips: [
      "Four-digit modes set special bits: setuid (4), setgid (2), and sticky (1).",
      "A lowercase s or t means execute is also set. Uppercase S or T means it is not.",
      "Type either form. Octal digits and symbolic strings are detected automatically.",
    ],
  },
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return tools.find((tool) => tool.slug === slug);
}

export function getCategory(id: ToolCategory): ToolCategoryDefinition {
  const category = toolCategories.find((item) => item.id === id);
  if (!category) {
    throw new Error(`Unknown tool category: ${id}`);
  }
  return category;
}

export function getRelatedTools(slug: string, limit = 3): ToolDefinition[] {
  const current = getToolBySlug(slug);
  if (!current) return [];
  const sameCategory = tools.filter((tool) => tool.category === current.category && tool.slug !== slug);
  const others = tools.filter((tool) => tool.category !== current.category && tool.slug !== slug);
  return [...sameCategory, ...others].slice(0, limit);
}
