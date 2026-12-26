import { describe, expect, it } from "vitest";
import { MAX_UUID_COUNT, generateUuidV4, generateUuids, validateUuidCount } from "./uuid";

const UUID_V4_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe("UUID generator logic", () => {
  it("generates RFC 4122 version 4 UUIDs", () => {
    for (let index = 0; index < 25; index += 1) {
      expect(generateUuidV4()).toMatch(UUID_V4_PATTERN);
    }
  });

  it("supports uppercase values", () => {
    const uuid = generateUuidV4({ uppercase: true });
    expect(uuid.toLowerCase()).toMatch(UUID_V4_PATTERN);
    expect(uuid).toBe(uuid.toUpperCase());
  });

  it("supports values without hyphens", () => {
    const uuid = generateUuidV4({ hyphens: false });
    expect(uuid).toMatch(/^[0-9a-f]{12}4[0-9a-f]{3}[89ab][0-9a-f]{15}$/);
    expect(uuid).not.toContain("-");
  });

  it("generates unique values in bulk", () => {
    const values = generateUuids(100);
    expect(values).toHaveLength(100);
    expect(new Set(values).size).toBe(100);
    values.forEach((value) => expect(value).toMatch(UUID_V4_PATTERN));
  });

  it("validates the requested count", () => {
    expect(validateUuidCount(1)).toBeNull();
    expect(validateUuidCount(MAX_UUID_COUNT)).toBeNull();
    expect(validateUuidCount(0)).toMatch(/at least/i);
    expect(validateUuidCount(101)).toMatch(/no more than/i);
    expect(validateUuidCount(2.5)).toMatch(/whole number/i);
    expect(() => generateUuids(0)).toThrow(RangeError);
    expect(() => generateUuids(101)).toThrow(RangeError);
  });
});
