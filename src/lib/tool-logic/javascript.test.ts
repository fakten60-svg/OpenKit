import { describe, expect, it } from "vitest";
import { JsToolError, minifyJavaScript } from "./javascript";

describe("JavaScript minifier logic", () => {
  it("removes comments and whitespace and reduces size", async () => {
    const input = `// Add two numbers
function add(first, second) {
  /* sum */
  return first + second;
}
console.log(add(2, 3));
`;
    const result = await minifyJavaScript(input);
    expect(result.code).not.toContain("Add two numbers");
    expect(result.code).not.toContain("sum");
    expect(result.code.length).toBeLessThan(input.length);
    expect(result.bytesAfter).toBeLessThan(result.bytesBefore);
    expect(result.savingsPercent).toBeGreaterThan(0);
  });

  it("keeps the original behavior", async () => {
    const input = `function square(value) {
  return value * value;
}
function greet(name) {
  return "Hello, " + name + "!";
}
globalThis.__devkitTest = [square(7), greet("DevKit")];
`;
    const result = await minifyJavaScript(input);
    const sandbox: Record<string, unknown> = {};
    new Function("globalThis", result.code)(sandbox);
    expect(sandbox.__devkitTest).toEqual([49, "Hello, DevKit!"]);
  });

  it("can disable name mangling", async () => {
    const input =
      "(function () { function greet(name) { return name; } console.log(greet('x')); })();";
    const mangled = await minifyJavaScript(input, { mangle: true });
    const readable = await minifyJavaScript(input, { mangle: false, compress: false });

    expect(mangled.code).not.toContain("greet");
    expect(readable.code).toContain("greet");
    expect(readable.code).toContain("name");
  });

  it("supports module syntax when module mode is on", async () => {
    const input = "export function add(a, b) {\n  return a + b;\n}";
    const result = await minifyJavaScript(input, { module: true });
    expect(result.code).toContain("export");
    expect(result.code).toContain("function add");
  });

  it("reports syntax errors with a line number", async () => {
    await expect(minifyJavaScript("const = ;")).rejects.toThrowError(JsToolError);
    try {
      await minifyJavaScript("function broken( {\n  return 1;\n}");
    } catch (error) {
      expect(error).toBeInstanceOf(JsToolError);
      expect((error as Error).message).toMatch(/Invalid JavaScript/i);
      expect((error as Error).message).toMatch(/line \d+/i);
      expect((error as Error).message).toMatch(/column \d+/i);
    }
  });

  it("rejects empty input", async () => {
    await expect(minifyJavaScript("   ")).rejects.toThrowError(/empty/i);
  });
});
