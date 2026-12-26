import { describe, expect, it } from "vitest";
import { TEXT_CASE_OPTIONS, convertAllCases, convertCase } from "./text-case";

describe("text case conversion", () => {
  it("converts ordinary phrases into every supported style", () => {
    expect(convertCase("hello world", "camel")).toBe("helloWorld");
    expect(convertCase("hello world", "pascal")).toBe("HelloWorld");
    expect(convertCase("hello world", "snake")).toBe("hello_world");
    expect(convertCase("hello world", "kebab")).toBe("hello-world");
    expect(convertCase("hello world", "constant")).toBe("HELLO_WORLD");
    expect(convertCase("hello world", "title")).toBe("Hello World");
    expect(convertCase("hello world", "sentence")).toBe("Hello world");
    expect(convertCase("hello world", "lower")).toBe("hello world");
    expect(convertCase("hello world", "upper")).toBe("HELLO WORLD");
  });

  it("splits camelCase, PascalCase, and acronyms", () => {
    expect(convertCase("helloWorld", "snake")).toBe("hello_world");
    expect(convertCase("HelloWorld", "snake")).toBe("hello_world");
    expect(convertCase("XMLHttpRequest", "camel")).toBe("xmlHttpRequest");
    expect(convertCase("XMLHttpRequest", "pascal")).toBe("XmlHttpRequest");
    expect(convertCase("XMLHttpRequest", "snake")).toBe("xml_http_request");
    expect(convertCase("XMLHttpRequest", "kebab")).toBe("xml-http-request");
    expect(convertCase("XMLHttpRequest", "constant")).toBe("XML_HTTP_REQUEST");
    expect(convertCase("getHTTPServer", "title")).toBe("Get Http Server");
  });

  it("handles mixed separators, repeated spaces, and numbers", () => {
    expect(convertCase("  hello   WORLD  ", "camel")).toBe("helloWorld");
    expect(convertCase("user_ID-2fa value", "snake")).toBe("user_id_2fa_value");
    expect(convertCase("version2Update", "kebab")).toBe("version2-update");
    expect(convertCase("already_snake_case", "pascal")).toBe("AlreadySnakeCase");
    expect(convertCase("path/to/file", "constant")).toBe("PATH_TO_FILE");
  });

  it("keeps punctuation for lower case and upper case", () => {
    expect(convertCase("Hello, World!", "lower")).toBe("hello, world!");
    expect(convertCase("Hello, World!", "upper")).toBe("HELLO, WORLD!");
    expect(convertCase("Hello, World!", "sentence")).toBe("Hello world");
    expect(convertCase("Hello, World!", "title")).toBe("Hello World");
  });

  it("supports accented and non-Latin letters", () => {
    expect(convertCase("über café", "title")).toBe("Über Café");
    expect(convertCase("über café", "snake")).toBe("über_café");
    expect(convertCase("привет мир", "pascal")).toBe("ПриветМир");
    expect(convertCase("Δelta Force", "kebab")).toBe("δelta-force");
  });

  it("returns an empty string for empty or punctuation-only input", () => {
    expect(convertCase("", "camel")).toBe("");
    expect(convertCase("   ", "snake")).toBe("");
    expect(convertCase("---", "constant")).toBe("");
    expect(convertCase("...", "lower")).toBe("...");
  });

  it("returns all nine styles with labels", () => {
    const results = convertAllCases("dev kit");
    expect(results).toHaveLength(TEXT_CASE_OPTIONS.length);
    expect(results.map((result) => result.id)).toEqual(TEXT_CASE_OPTIONS.map((option) => option.id));
    expect(results.find((result) => result.id === "camel")?.value).toBe("devKit");
    expect(results.find((result) => result.id === "constant")?.value).toBe("DEV_KIT");
    expect(results.every((result) => result.label.length > 0)).toBe(true);
  });
});
