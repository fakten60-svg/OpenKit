import { describe, expect, it } from "vitest";
import {
  JsonToolError,
  cleanJsonErrorMessage,
  formatJson,
  getJsonErrorLocation,
  getJsonStats,
  minifyJson,
  parseJson,
  validateJson,
} from "./json";

describe("JSON formatter and validator logic", () => {
  it("formats JSON with two spaces", () => {
    const result = formatJson('{"name":"DevKit","stable":true}', { indent: 2 });
    expect(result).toBe('{\n  "name": "DevKit",\n  "stable": true\n}');
  });

  it("formats JSON with four spaces and tabs", () => {
    expect(formatJson('{"a":1}', { indent: 4 })).toBe('{\n    "a": 1\n}');
    expect(formatJson('{"a":1}', { indent: "tab" })).toBe('{\n\t"a": 1\n}');
  });

  it("sorts object keys at every level but keeps array order", () => {
    const input = '{"b":1,"a":{"d":2,"c":[3,{"z":1,"y":2}]}}';
    const result = formatJson(input, { sortKeys: true });
    expect(result).toBe(
      '{\n  "a": {\n    "c": [\n      3,\n      {\n        "y": 2,\n        "z": 1\n      }\n    ],\n    "d": 2\n  },\n  "b": 1\n}',
    );
  });

  it("minifies JSON", () => {
    expect(minifyJson(' { "a" : [ 1, 2 ], "b" : true } ')).toBe('{"a":[1,2],"b":true}');
  });

  it("accepts top-level primitives", () => {
    expect(parseJson("42")).toBe(42);
    expect(parseJson('"text"')).toBe("text");
    expect(parseJson("null")).toBeNull();
  });

  it("reports an empty input clearly", () => {
    expect(() => parseJson("   ")).toThrowError(JsonToolError);
    expect(() => formatJson("")).toThrowError(/empty/i);
  });

  it("reports line and column for JSON errors", () => {
    const result = validateJson('{\n  "a": 1,\n}');
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.line).toBe(3);
      expect(result.column).toBe(1);
      expect(result.error).toBeTruthy();
    }
  });

  it("cleans engine-specific error text", () => {
    expect(
      cleanJsonErrorMessage('Unexpected token \'}\', "{\'a\': }" is not valid JSON'),
    ).toBe("Unexpected token '}'");
    expect(cleanJsonErrorMessage("Expected ':' after property name at position 5 (line 1 column 6)")).toBe(
      "Expected ':' after property name",
    );
    expect(cleanJsonErrorMessage("Unexpected end of JSON input")).toBe("Unexpected end of JSON input");
  });

  it("calculates locations from raw error strings", () => {
    expect(getJsonErrorLocation("Bad token at line 4 column 7", "")).toEqual({ line: 4, column: 7 });
    expect(getJsonErrorLocation("Unexpected token at position 4", "ab\ncd")).toEqual({
      line: 2,
      column: 2,
    });
    expect(getJsonErrorLocation("Unexpected token 'x'", "")).toEqual({});
  });

  it("collects stats for objects, arrays, and primitives", () => {
    const value = parseJson(
      '{"name":"DevKit","tags":["a","b"],"meta":{"active":true,"version":2}}',
    );
    expect(getJsonStats(value)).toEqual({
      type: "object",
      keys: 5,
      items: 2,
      depth: 3,
      nodes: 8,
    });

    expect(getJsonStats([1, [2, 3]])).toEqual({ type: "array", keys: 0, items: 4, depth: 3, nodes: 5 });
    expect(getJsonStats("hello")).toEqual({ type: "string", keys: 0, items: 0, depth: 1, nodes: 1 });
    expect(getJsonStats(null)).toEqual({ type: "null", keys: 0, items: 0, depth: 1, nodes: 1 });
  });

  it("returns structured validation results", () => {
    const valid = validateJson('{"ok":true}');
    expect(valid.valid).toBe(true);
    if (valid.valid) {
      expect(valid.stats.type).toBe("object");
      expect(valid.stats.keys).toBe(1);
    }

    const invalid = validateJson("[1, 2,]");
    expect(invalid.valid).toBe(false);
    if (!invalid.valid) {
      expect(invalid.error).toContain("Unexpected token");
    }
  });
});
