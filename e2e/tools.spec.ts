import { test, expect } from "@playwright/test";
import { openApp } from "./helpers";

test.describe("Main tool flows", () => {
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
    await expect(alert).toContainText("Unexpected token");
    await expect(page.getByRole("button", { name: "Download formatted JSON" })).toBeDisabled();
    await expect(page.getByText("Invalid JSON").first()).toBeVisible();
  });

  test("JSON Validator shows structure stats and error locations", async ({ page }) => {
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
    await expect(alert).toContainText(/Line \d+/);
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
});
