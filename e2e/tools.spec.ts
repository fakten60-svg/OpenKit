import { test, expect } from "@playwright/test";
import { openApp } from "./helpers";

test.describe("Tool flows", () => {
  test("JSON Formatter formats, reports syntax errors, and downloads", async ({ page }) => {
    await openApp(page, "/tools/json-formatter");

    const input = page.getByLabel("JSON input");
    const output = page.getByLabel("Formatted JSON output");

    await input.fill('{"b":1,"a":[true,null]}');
    await expect(output).toHaveValue(/"b": 1/);
    await expect(output).toHaveValue(/"a": \[/);
    await expect(page.getByText("Valid JSON").first()).toBeVisible();

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download formatted JSON" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("devkit-formatted.json");

    await input.fill('{"a":}');
    const alert = page.locator('main [role="alert"]');
    await expect(alert).toContainText("This JSON is not valid");
    await expect(alert).toContainText(/unexpected/i);
    await expect(page.getByRole("button", { name: "Download formatted JSON" })).toBeDisabled();
    await expect(page.getByText("Invalid JSON").first()).toBeVisible();
  });

  test("JSON Validator shows structure stats and parser errors", async ({ page }) => {
    await openApp(page, "/tools/json-validator");

    const input = page.getByLabel("JSON to validate");
    await expect(page.getByRole("heading", { name: "Valid JSON", exact: true })).toBeVisible();

    await input.fill('{"ok": true, "items": [1, 2, 3]}');
    await expect(page.getByRole("heading", { name: "Valid JSON", exact: true })).toBeVisible();
    const topLevelType = page
      .locator("dt", { hasText: /^Top-level type$/ })
      .locator("xpath=following-sibling::dd")
      .first();
    const arrayItems = page
      .locator("dt", { hasText: /^Array items$/ })
      .locator("xpath=following-sibling::dd")
      .first();
    await expect(topLevelType).toHaveText("object");
    await expect(arrayItems).toHaveText("3");

    await input.fill('{"ok": true,');
    const alert = page.locator('main [role="alert"]');
    await expect(alert).toContainText("Invalid JSON");
    await expect(alert).toContainText("Parser message");
    await expect(alert).toContainText(/JSON Parse error|property name/i);
    await expect(page.getByText("What to check")).toBeVisible();

    await input.fill("");
    await expect(page.getByRole("heading", { name: "Waiting for JSON" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Valid JSON", exact: true })).toHaveCount(0);
  });

  test("Base64 Encoder / Decoder encodes, swaps, decodes, and reports invalid input", async ({ page }) => {
    await openApp(page, "/tools/base64-encoder-decoder");

    const input = page.getByLabel("Text to encode");
    const output = page.getByLabel("Conversion result");

    await input.fill("hello world");
    await expect(output).toHaveValue("aGVsbG8gd29ybGQ=");

    await page.getByRole("button", { name: "Swap" }).click();
    const decodeInput = page.getByLabel("Base64 to decode");
    await expect(decodeInput).toHaveValue("aGVsbG8gd29ybGQ=");
    await expect(output).toHaveValue("hello world");

    await decodeInput.fill("!!!not-base64!!!");
    await expect(page.locator('main [role="alert"]')).toContainText("Could not decode this Base64");
    await expect(output).toHaveValue("");
    await expect(page.getByText("Conversion failed")).toBeVisible();
  });

  test("JWT Decoder shows header and payload, warns about signatures, and rejects bad tokens", async ({ page }) => {
    await openApp(page, "/tools/jwt-decoder");

    await expect(page.getByText("The signature is not verified.")).toBeVisible();
    await expect(page.locator("pre code").first()).toContainText('"alg": "HS256"');
    await expect(page.locator("pre code").nth(1)).toContainText('"name": "Ada Lovelace"');
    await expect(page.getByText("Time claims").first()).toBeVisible();

    const input = page.getByLabel("JSON Web Token");
    await input.fill("abc");
    const alert = page.locator('main [role="alert"]');
    await expect(alert).toContainText("Could not decode this token");
    await expect(input).toHaveAttribute("aria-invalid", "true");

    await page.getByTitle("Load sample token").click();
    await expect(page.locator("pre code").first()).toContainText('"alg": "HS256"');
    await expect(page.locator('main [role="alert"]')).toHaveCount(0);

    await input.fill("");
    await expect(page.getByRole("heading", { name: "Paste a token to inspect it" })).toBeVisible();
  });

  test("Markdown Preview renders safe HTML and removes scripts and event handlers", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    await openApp(page, "/tools/markdown-preview");

    const input = page.getByLabel("Markdown input");
    const preview = page.locator('[aria-label="Rendered Markdown preview"]');

    await input.fill(
      '# Hello\n\n**bold** [link](https://example.com)\n\n<script>window.__xss = 1</script><img src="x" onerror="window.__xss = 2">',
    );

    await expect(preview.locator("h1")).toHaveText("Hello");
    await expect(preview.locator("strong")).toHaveText("bold");
    await expect(preview.locator("a")).toHaveAttribute("href", "https://example.com");
    await expect(preview.locator("script")).toHaveCount(0);
    await expect(preview.locator("[onerror]")).toHaveCount(0);
    const xss = await page.evaluate(
      () => (window as Window & { __xss?: number }).__xss,
    );
    expect(xss).toBeUndefined();
    await expect(page.getByText("HTML sanitized")).toBeVisible();
    await expect(page.getByRole("button", { name: "Copy HTML" })).toBeEnabled();

    await input.fill("");
    await expect(preview).toContainText("Nothing to preview yet");
    expect(pageErrors).toEqual([]);
  });

  test("QR Code Generator renders a PNG, downloads it, and handles empty content", async ({ page }) => {
    await openApp(page, "/tools/qr-code-generator");

    const image = page.locator('img[alt^="QR code for"]');
    const downloadButton = page.getByRole("button", { name: "Download PNG" });

    await expect(image).toBeVisible();
    await expect(image).toHaveAttribute("src", /^data:image\/png;base64,/);
    await expect(downloadButton).toBeEnabled();

    const downloadPromise = page.waitForEvent("download");
    await downloadButton.click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("devkit-qr-code.png");

    await page.getByTitle("Clear content").click();
    await expect(page.getByText("Cannot generate a QR code")).toBeVisible();
    await expect(page.locator('main [role="alert"]')).toContainText(/Enter text or a URL/i);
    await expect(downloadButton).toBeDisabled();

    await page.getByLabel("QR code content").fill("https://example.com");
    await expect(image).toBeVisible();
    await expect(image).toHaveAttribute("alt", "QR code for https://example.com");
    await expect(downloadButton).toBeEnabled();
  });

  test("Regex Tester finds matches, validates patterns, and resets the sample", async ({ page }) => {
    await openApp(page, "/tools/regex-tester");

    const pattern = page.getByLabel("Regular expression pattern");
    const testString = page.getByLabel("Test string");
    const matches = page.getByRole("list", { name: "Regex matches" });

    await expect(matches.getByRole("listitem")).toHaveCount(2);
    await expect(matches).toContainText("ada@example.com");
    await expect(matches).toContainText("grace@devkit.dev");

    await pattern.fill("[");
    await expect(page.locator('main [role="alert"]')).toContainText("This regular expression is not valid");
    await expect(page.getByText("Fix the pattern to continue")).toBeVisible();

    await page.getByTitle("Restore the sample pattern and text").click();
    await expect(matches.getByRole("listitem")).toHaveCount(2);

    await pattern.fill("\\d+");
    await testString.fill("a1 b22 c333");
    await expect(matches.getByRole("listitem")).toHaveCount(3);
    await expect(matches).toContainText("333");
  });

  test("Hash Generator creates known digests and supports uppercase hex", async ({ page }) => {
    await openApp(page, "/tools/hash-generator");

    const input = page.getByLabel("Text to hash");
    await expect(
      page.getByText("2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("5d41402abc4b2a76b9719d911017c592", { exact: true })).toBeVisible();
    await expect(page.getByText(/MD5 and SHA-1 are fast legacy hashes/)).toBeVisible();

    await input.fill("hello world");
    await expect(
      page.getByText("b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("5eb63bbbe01eeed093cb22bb8f5acdc3", { exact: true })).toBeVisible();

    await page.getByText("Uppercase hex", { exact: true }).click();
    await expect(
      page.getByText("B94D27B9934D3E08A52E52D7DA7DABFAC484EFE37A5380EE9088F7ACE2EFCDE9", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("5EB63BBBE01EEED093CB22BB8F5ACDC3", { exact: true })).toBeVisible();
  });

  test("Diff Checker shows added and removed lines and downloads a unified diff", async ({ page }) => {
    await openApp(page, "/tools/diff-checker");

    const original = page.getByLabel("Original text");
    const changed = page.getByLabel("Changed text");
    await original.fill("alpha\nbeta\ngamma");
    await changed.fill("alpha\nBETA\ngamma\ndelta");

    await expect(page.getByText("+2 added", { exact: true })).toBeVisible();
    await expect(page.getByText("-1 removed", { exact: true })).toBeVisible();
    await expect(page.getByText("+2 / -1", { exact: true })).toBeVisible();

    const lines = page.getByRole("list", { name: "Line by line differences" });
    await expect(lines.getByRole("listitem")).toHaveCount(5);
    await expect(lines).toContainText("BETA");
    await expect(lines).toContainText("delta");

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download unified diff" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("devkit-changes.diff");

    await original.fill("same");
    await changed.fill("same");
    await expect(page.getByText("No differences found")).toBeVisible();
    await expect(page.getByText("Identical texts")).toBeVisible();

    await page.getByTitle("Clear both texts").click();
    await expect(page.getByText("Paste two texts to compare")).toBeVisible();
    await expect(page.getByRole("button", { name: "Download unified diff" })).toBeDisabled();
  });

  test("Color Converter converts formats, checks contrast, and handles invalid colors", async ({ page }) => {
    await openApp(page, "/tools/color-converter");

    const input = page.locator("#color-input");
    await expect(input).toHaveValue("#127a55");

    await input.fill("rgb(255, 0, 0)");
    await expect(page.locator("code").filter({ hasText: /^#ff0000$/ })).toBeVisible();
    await expect(page.locator("code").filter({ hasText: /^rgb\(255, 0, 0\)$/ })).toBeVisible();
    await expect(page.locator("code").filter({ hasText: /^hsl\(0, 100%, 50%\)$/ })).toBeVisible();
    await expect(page.locator("code").filter({ hasText: /^hsv\(0, 100%, 100%\)$/ })).toBeVisible();
    await expect(page.getByText("5.25:1", { exact: true })).toBeVisible();
    await expect(page.getByText("4.00:1", { exact: true })).toBeVisible();

    await input.fill("#0000ff80");
    await expect(page.locator("code").filter({ hasText: /^#0000ff80$/ })).toBeVisible();
    await expect(page.locator("code").filter({ hasText: /^rgba\(0, 0, 255, 0\.502\)$/ })).toBeVisible();

    await input.fill("not-a-color");
    await expect(page.locator('main [role="alert"]')).toContainText("Could not read this color");
    await expect(page.getByText("No formats yet")).toBeVisible();
    await expect(page.getByText("Fix the color value")).toBeVisible();

    await page.getByTitle("Clear input").click();
    await expect(page.getByText("Enter a color to start")).toBeVisible();
    await expect(input).toHaveValue("");

    await page.getByTitle("Load sample color").click();
    await expect(input).toHaveValue("#127a55");
  });

  test("Text Case Converter shows all styles and clears to its empty state", async ({ page }) => {
    await openApp(page, "/tools/text-case-converter");

    const input = page.getByLabel("Text to convert between cases");
    const main = page.locator("main");
    await input.fill("hello world");

    for (const value of [
      "helloWorld",
      "HelloWorld",
      "hello_world",
      "hello-world",
      "HELLO_WORLD",
      "Hello World",
      "Hello world",
      "hello world",
      "HELLO WORLD",
    ]) {
      await expect(main).toContainText(value);
    }
    await expect(page.getByRole("button", { name: "Copy camelCase" })).toBeEnabled();

    await page.getByTitle("Clear text").click();
    await expect(page.getByText("Waiting for text")).toBeVisible();
    await expect(input).toHaveValue("");
  });

  test("Unix Permissions Converter converts octal and symbolic modes", async ({ page }) => {
    await openApp(page, "/tools/unix-permissions-converter");

    const input = page.locator("#permission-input");
    const main = page.locator("main");

    await expect(main).toContainText("rwxr-xr-x");
    await expect(main).toContainText("chmod 755 path");

    await input.fill("4755");
    await expect(main).toContainText("rwsr-xr-x");
    await expect(main).toContainText("chmod 4755 path");

    await input.fill("rwxr-xr-t");
    await expect(main).toContainText("1755");
    await expect(main).toContainText("Sticky");

    await input.fill("888");
    await expect(page.locator('main [role="alert"]')).toBeVisible();
    await expect(main).toContainText("Could not read these permissions");
    await expect(main).toContainText("Octal permissions use only digits 0 to 7.");

    await page.getByRole("button", { name: "644 · files" }).click();
    await expect(input).toHaveValue("644");
    await expect(main).toContainText("rw-r--r--");
  });

  test("UUID Generator creates valid v4 values and validates the count", async ({ page }) => {
    await openApp(page, "/tools/uuid-generator");

    const countInput = page.locator("#uuid-count");
    const codes = page.getByRole("list", { name: "Generated UUID values" }).locator("code");
    const generate = page.getByRole("button", { name: "Generate" });
    const lowerPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
    const upperPattern =
      /^[0-9A-F]{8}-[0-9A-F]{4}-4[0-9A-F]{3}-[89AB][0-9A-F]{3}-[0-9A-F]{12}$/;
    const upperNoHyphensPattern = /^[0-9A-F]{12}4[0-9A-F]{3}[89AB][0-9A-F]{15}$/;

    await expect(codes).toHaveCount(5);
    const initial = await codes.allTextContents();
    expect(new Set(initial).size).toBe(5);
    for (const value of initial) expect(value).toMatch(lowerPattern);

    await countInput.fill("3");
    await generate.click();
    await expect(codes).toHaveCount(3);
    const generated = await codes.allTextContents();
    expect(new Set(generated).size).toBe(3);
    for (const value of generated) expect(value).toMatch(lowerPattern);

    await page.getByText("Uppercase letters", { exact: true }).click();
    await expect(page.getByRole("switch", { name: "Uppercase letters" })).toBeChecked();
    const upperCase = await codes.allTextContents();
    expect(upperCase.every((value) => value === value.toUpperCase())).toBe(true);
    for (const value of upperCase) expect(value).toMatch(upperPattern);

    await page.getByText("Remove hyphens", { exact: true }).click();
    await expect(page.getByRole("switch", { name: "Remove hyphens" })).toBeChecked();
    const compact = await codes.allTextContents();
    expect(new Set(compact).size).toBe(3);
    for (const value of compact) expect(value).toMatch(upperNoHyphensPattern);

    const alert = page.locator('main [role="alert"]');
    await countInput.fill("0");
    await generate.click();
    await expect(alert).toContainText("Generate at least 1 UUID.");
    await expect(codes).toHaveCount(3);

    await countInput.fill("101");
    await generate.click();
    await expect(alert).toContainText("Generate no more than 100 UUIDs at once.");

    await countInput.fill("2.5");
    await generate.click();
    await expect(alert).toContainText("Count must be a whole number.");

    await countInput.fill("1");
    await generate.click();
    await expect(codes).toHaveCount(1);
    await expect(alert).toHaveCount(0);
  });

  test("HTML Formatter formats with different indents, downloads, and handles empty and oversized input", async ({ page }) => {
    await openApp(page, "/tools/html-formatter");

    const input = page.getByLabel("HTML input");
    const output = page.getByLabel("Formatted HTML output");
    const indent = page.getByLabel("HTML indentation");
    const downloadButton = page.getByRole("button", { name: "Download formatted HTML" });

    await expect(page.getByText("Formats as you type")).toBeVisible();
    await expect(downloadButton).toBeEnabled();

    await input.fill("<div><p>Hello</p><section><span>world</span></section></div>");
    await expect(output).toHaveValue(
      "<div>\n  <p>Hello</p>\n  <section><span>world</span></section>\n</div>\n",
    );

    await indent.selectOption("4");
    await expect(output).toHaveValue(
      "<div>\n    <p>Hello</p>\n    <section><span>world</span></section>\n</div>\n",
    );

    await indent.selectOption("tab");
    await expect(output).toHaveValue(
      "<div>\n\t<p>Hello</p>\n\t<section><span>world</span></section>\n</div>\n",
    );

    const downloadPromise = page.waitForEvent("download");
    await downloadButton.click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("devkit-formatted.html");

    await page.getByTitle("Clear input").click();
    await expect(input).toHaveValue("");
    await expect(output).toHaveValue("");
    await expect(page.getByText("Waiting for input").first()).toBeVisible();
    await expect(downloadButton).toBeDisabled();

    await page.getByTitle("Load sample HTML").click();
    await expect(input).toHaveValue(/Hello, DevKit!/);
    await expect(indent).toHaveValue("2");
    await expect(output).toHaveValue(/<h1>Hello, DevKit!<\/h1>/);
    await expect(downloadButton).toBeEnabled();

    await input.fill("a".repeat(500_001));
    const alert = page.locator('main [role="alert"]');
    await expect(alert).toContainText("Could not format this HTML");
    await expect(alert).toContainText("This HTML is too large");
    await expect(page.getByText("Fix the HTML to continue")).toBeVisible();
    await expect(output).toHaveValue("");
    await expect(downloadButton).toBeDisabled();
  });

  test("CSS Minifier minifies, downloads, reports syntax errors, and clears", async ({ page }) => {
    await openApp(page, "/tools/css-minifier");

    const input = page.getByLabel("CSS input");
    const output = page.getByLabel("Minified CSS output");
    const downloadButton = page.getByRole("button", { name: "Download minified CSS" });
    const optimize = page.getByRole("switch", { name: "Optimize rules" });

    await input.fill(".card { color: red; margin: 0px 0px 0px 0px; }");
    await expect(output).toHaveValue(".card{color:red;margin:0}");
    await expect(page.getByText(/Minifies as you type/)).toBeVisible();

    await expect(optimize).toBeChecked();
    await page.getByText("Optimize rules", { exact: true }).click();
    await expect(optimize).not.toBeChecked();
    await expect(output).not.toHaveValue("");
    await page.getByText("Optimize rules", { exact: true }).click();
    await expect(optimize).toBeChecked();
    await expect(output).toHaveValue(".card{color:red;margin:0}");

    const downloadPromise = page.waitForEvent("download");
    await downloadButton.click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("devkit-styles.min.css");

    await input.fill("a { color red; }");
    const alert = page.locator('main [role="alert"]');
    await expect(alert).toContainText("Could not minify this CSS");
    await expect(alert).toContainText(/Invalid CSS/i);
    await expect(alert).toContainText(/line 1/i);
    await expect(page.getByText("Fix the CSS to continue")).toBeVisible();
    await expect(output).toHaveValue("");
    await expect(downloadButton).toBeDisabled();

    await page.getByTitle("Clear input").click();
    await expect(input).toHaveValue("");
    await expect(output).toHaveValue("");
    await expect(page.getByText("Waiting for input").first()).toBeVisible();
    await expect(downloadButton).toBeDisabled();

    await page.getByTitle("Load sample CSS").click();
    await expect(output).toHaveValue(/\.card\{/);
    await expect(downloadButton).toBeEnabled();
  });

  test("JavaScript Minifier minifies, toggles mangling, downloads, and reports syntax errors", async ({ page }) => {
    await openApp(page, "/tools/javascript-minifier");

    const input = page.getByLabel("JavaScript input");
    const output = page.getByLabel("Minified JavaScript output");
    const downloadButton = page.getByRole("button", { name: "Download minified JavaScript" });
    const minifyButton = page.getByRole("button", { name: "Minify", exact: true });

    await expect(output).toHaveValue(/console\.log/);
    await expect(page.getByText("Minified", { exact: true })).toBeVisible();

    await input.fill("function add(first, second) { return first + second; }");
    await expect(page.getByText("Input changed · run Minify again")).toBeVisible();
    await expect(page.getByText("STALE", { exact: true })).toBeVisible();
    await minifyButton.click();
    await expect(page.getByText("Minified", { exact: true })).toBeVisible();
    await expect(output).toHaveValue(/^function add\([a-z],[a-z]\)\{return [a-z]\+[a-z]\}$/);

    await page.getByText("Mangle names", { exact: true }).click();
    await expect(page.getByRole("switch", { name: "Mangle names" })).not.toBeChecked();
    await expect(output).toHaveValue("function add(first,second){return first+second}");

    const downloadPromise = page.waitForEvent("download");
    await downloadButton.click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("devkit-script.min.js");

    await input.fill("function broken( {\n  return 1;\n}");
    await minifyButton.click();
    const alert = page.locator('main [role="alert"]');
    await expect(alert).toContainText("Could not minify this JavaScript");
    await expect(alert).toContainText(/Invalid JavaScript/i);
    await expect(alert).toContainText(/line \d+/i);
    await expect(alert).toContainText(/column \d+/i);
    await expect(output).toHaveValue("");
    await expect(downloadButton).toBeDisabled();

    await page.getByTitle("Clear input").click();
    await expect(input).toHaveValue("");
    await expect(output).toHaveValue("");
    await expect(page.getByText("Waiting for input").first()).toBeVisible();
    await expect(minifyButton).toBeDisabled();

    await page.getByTitle("Load sample JavaScript").click();
    await expect(input).toHaveValue(/calculateTotal/);
    await expect(output).toHaveValue(/console\.log/);
  });

  test("Timestamp Converter converts timestamps and local dates, and reports invalid values", async ({ page }) => {
    await openApp(page, "/tools/timestamp-converter");

    const main = page.locator("main");
    const timestampInput = page.locator("#timestamp-input");
    const unit = page.locator("#timestamp-unit");
    const direction = page.getByRole("group", { name: "Conversion direction" });

    await timestampInput.fill("1700000000");
    await expect(main).toContainText("2023-11-14T22:13:20.000Z");
    await expect(main).toContainText("1700000000");
    await expect(main).toContainText("1700000000000");
    await expect(main).toContainText("Reading as seconds");
    await expect(page.getByText("Read as seconds", { exact: true })).toBeVisible();
    await expect(main).toContainText(/years? ago/i);

    await timestampInput.fill("1700000000000");
    await expect(main).toContainText("2023-11-14T22:13:20.000Z");
    await expect(main).toContainText("Reading as milliseconds");
    await expect(page.getByText("Read as milliseconds", { exact: true })).toBeVisible();

    await timestampInput.fill("1500");
    await unit.selectOption("milliseconds");
    await expect(main).toContainText("1970-01-01T00:00:01.500Z");
    await expect(main).toContainText("Reading as milliseconds");

    await timestampInput.fill("2026-01-01");
    const alert = page.locator('main [role="alert"]');
    await expect(alert).toContainText("Could not convert that value");
    await expect(alert).toContainText("A Unix timestamp must be a whole number.");
    await expect(timestampInput).toHaveAttribute("aria-invalid", "true");
    await expect(main).toContainText("Check the value");

    await timestampInput.fill("");
    await expect(alert).toHaveCount(0);
    await expect(main).toContainText("Enter a Unix timestamp");
    await expect(main).toContainText("Waiting for input");

    await direction.getByRole("button", { name: "Date → Timestamp" }).click();
    const dateInput = page.locator("#date-input");
    await expect(dateInput).toBeVisible();
    await dateInput.fill("2024-06-15T14:30");
    const expected = await page.evaluate(() => {
      const milliseconds = new Date(2024, 5, 15, 14, 30, 0).getTime();
      return {
        milliseconds,
        seconds: Math.floor(milliseconds / 1000),
        iso: new Date(milliseconds).toISOString(),
      };
    });
    await expect(main).toContainText(expected.iso);
    await expect(main).toContainText(String(expected.seconds));
    await expect(main).toContainText(String(expected.milliseconds));
    await expect(main).toContainText("Date parsed");
  });

  test("URL Encoder / Decoder encodes components and full URLs, swaps, and rejects bad encoding", async ({ page }) => {
    await openApp(page, "/tools/url-encoder-decoder");

    const output = page.getByLabel("Conversion result");
    const input = page.getByLabel("Text or URL to encode");
    const scope = page.getByRole("group", { name: "Encoding scope" });
    const direction = page.getByRole("group", { name: "Conversion direction" });

    await expect(input).toHaveValue("hello world & café 🚀");
    await expect(output).toHaveValue("hello%20world%20%26%20caf%C3%A9%20%F0%9F%9A%80");

    await input.fill("a&b=c?d/e#f");
    await expect(output).toHaveValue("a%26b%3Dc%3Fd%2Fe%23f");

    await scope.getByRole("button", { name: "Full URL" }).click();
    await expect(scope.getByRole("button", { name: "Full URL" })).toHaveAttribute("aria-pressed", "true");
    await input.fill("https://example.com/search?q=hello world&lang=en#top");
    await expect(output).toHaveValue("https://example.com/search?q=hello%20world&lang=en#top");
    await expect(page.getByText("URL structure is kept")).toBeVisible();

    await scope.getByRole("button", { name: "Component" }).click();
    await direction.getByRole("button", { name: "Decode" }).click();
    const decodeInput = page.getByLabel("Encoded URL or component to decode");
    await decodeInput.fill("hello%20world");
    await expect(output).toHaveValue("hello world");
    await expect(page.getByText("Decoded text")).toBeVisible();

    await page.getByRole("button", { name: "Swap" }).click();
    await expect(page.getByLabel("Text or URL to encode")).toHaveValue("hello world");
    await expect(output).toHaveValue("hello%20world");

    await direction.getByRole("button", { name: "Decode" }).click();
    await page.getByLabel("Encoded URL or component to decode").fill("%E0%A4%A");
    const alert = page.locator('main [role="alert"]');
    await expect(alert).toContainText("Could not decode this input");
    await expect(alert).toContainText(/invalid percent-encoding/i);
    await expect(page.getByText("Conversion failed")).toBeVisible();
    await expect(output).toHaveValue("");

    await page.getByTitle("Clear input").click();
    await expect(page.getByLabel("Encoded URL or component to decode")).toHaveValue("");
    await expect(output).toHaveValue("");
    await expect(page.getByText("Waiting for input")).toBeVisible();
    await expect(page.getByRole("button", { name: "Swap" })).toBeDisabled();

    await page.getByTitle("Load a sample").click();
    await expect(page.getByLabel("Encoded URL or component to decode")).toHaveValue(
      "hello world & café 🚀",
    );
  });

  test("Word Counter shows live text stats, keywords, and empty state", async ({ page }) => {
    await openApp(page, "/tools/word-counter");

    const input = page.getByLabel("Text to count");
    const main = page.locator("main");
    const stat = (label: string) => {
      const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return page
        .locator("dt", { hasText: new RegExp(`^${escaped}$`) })
        .locator("xpath=following-sibling::dd")
        .first();
    };
    const keywords = page.locator("div.panel").filter({ hasText: "Top keywords" });
    const keywordWord = (word: string) =>
      keywords.locator("span.font-medium", { hasText: new RegExp(`^${word}$`) });
    const keywordCount = (word: string) =>
      keywordWord(word).locator("xpath=following-sibling::span");

    await input.fill("hello world");
    await expect(stat("Words")).toHaveText("2");
    await expect(stat("Characters")).toHaveText("11");
    await expect(stat("Characters (no spaces)")).toHaveText("10");
    await expect(stat("Sentences")).toHaveText("1");
    await expect(stat("Paragraphs")).toHaveText("1");
    await expect(stat("Lines")).toHaveText("1");
    await expect(stat("Unique words")).toHaveText("2");
    await expect(stat("Reading time")).toHaveText("1 min");
    await expect(stat("Speaking time")).toHaveText("1 min");
    await expect(main).toContainText("Counts update as you type");

    await input.fill("First sentence. Second sentence!\n\nNew paragraph.");
    await expect(stat("Words")).toHaveText("6");
    await expect(stat("Sentences")).toHaveText("3");
    await expect(stat("Paragraphs")).toHaveText("2");
    await expect(stat("Lines")).toHaveText("3");
    await expect(stat("Unique words")).toHaveText("5");

    await input.fill("apple banana apple cherry banana apple the and of to");
    await expect(stat("Words")).toHaveText("10");
    await expect(keywordWord("apple")).toBeVisible();
    await expect(keywordCount("apple")).toHaveText("3");
    await expect(keywordCount("banana")).toHaveText("2");
    await expect(keywordWord("the")).toHaveCount(0);

    await input.fill("well-known don't stop a_b c—d");
    await expect(stat("Words")).toHaveText("7");

    await page.getByTitle("Clear text").click();
    await expect(input).toHaveValue("");
    await expect(page.getByText("Waiting for text")).toBeVisible();
    await expect(stat("Words")).toHaveText("0");
    await expect(stat("Characters")).toHaveText("0");
    await expect(keywords).toContainText("No keywords yet");
    await expect(page.getByTitle("Clear text")).toBeDisabled();

    await page.getByTitle("Load sample text").click();
    await expect(input).toHaveValue(/DevKit is a collection of small, fast developer tools/);
    await expect(keywordWord("tools")).toBeVisible();
    await expect(stat("Words")).not.toHaveText("0");
  });

  test("HTML Entity Encoder / Decoder encodes in three styles, swaps, decodes, and clears", async ({ page }) => {
    await openApp(page, "/tools/html-entity-encoder-decoder");

    const output = page.getByLabel("Conversion result");
    const input = page.getByLabel("Text or HTML to encode");
    const direction = page.getByRole("group", { name: "Conversion direction" });
    const style = page.getByRole("group", { name: "Encoding style" });

    await expect(input).toHaveValue(`<p class="note">Tom & Jerry's café — 100% fresh 🚀</p>`);
    await expect(output).toHaveValue(
      "&lt;p class=&quot;note&quot;&gt;Tom &amp; Jerry&#39;s café — 100% fresh 🚀&lt;/p&gt;",
    );
    await expect(page.getByText("Special characters are escaped")).toBeVisible();

    await page.getByRole("button", { name: "Swap" }).click();
    await expect(direction.getByRole("button", { name: "Decode" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.getByLabel("Text with HTML entities to decode")).toHaveValue(
      "&lt;p class=&quot;note&quot;&gt;Tom &amp; Jerry&#39;s café — 100% fresh 🚀&lt;/p&gt;",
    );
    await expect(output).toHaveValue(`<p class="note">Tom & Jerry's café — 100% fresh 🚀</p>`);

    await direction.getByRole("button", { name: "Encode" }).click();
    await expect(style).toBeVisible();
    await input.fill("© 2026 — café 🚀 & <ok>");
    await style.getByRole("button", { name: "Named" }).click();
    await expect(output).toHaveValue("&copy; 2026 &mdash; caf&eacute; &#128640; &amp; &lt;ok&gt;");

    await style.getByRole("button", { name: "Numeric" }).click();
    await input.fill(`<p class="x">café 🚀</p>`);
    await expect(output).toHaveValue("&#60;p class=&#34;x&#34;&#62;caf&#233; &#128640;&#60;/p&#62;");

    await direction.getByRole("button", { name: "Decode" }).click();
    await expect(style).toHaveCount(0);
    const decodeInput = page.getByLabel("Text with HTML entities to decode");
    await decodeInput.fill("&lt;p&gt;Tom &amp; Jerry&#39;s&lt;/p&gt; &copy; &#x1F680; &bogus;");
    await expect(output).toHaveValue("<p>Tom & Jerry's</p> © 🚀 &bogus;");
    await expect(page.getByText("Entities are converted back to characters")).toBeVisible();

    await decodeInput.fill("&#0; &#xD800;");
    await expect(output).toHaveValue("\uFFFD \uFFFD");

    await page.getByTitle("Clear input").click();
    await expect(decodeInput).toHaveValue("");
    await expect(output).toHaveValue("");
    await expect(page.getByText("Waiting for input")).toBeVisible();
    await expect(page.getByRole("button", { name: "Swap" })).toBeDisabled();

    await page.getByTitle("Load a sample").click();
    await expect(decodeInput).toHaveValue(
      `<p class="note">Tom & Jerry's café — 100% fresh 🚀</p>`,
    );
  });
});
