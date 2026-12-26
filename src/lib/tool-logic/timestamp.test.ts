import { describe, expect, it } from "vitest";
import {
  TimestampError,
  convertTimestamp,
  dateToTimestamp,
  formatRelativeTime,
  parseLocalDateInput,
} from "./timestamp";

const NOW = Date.UTC(2024, 0, 1, 0, 0, 0);

describe("Timestamp converter logic", () => {
  it("converts Unix seconds to dates", () => {
    const result = convertTimestamp("1700000000", "auto", NOW);
    expect(result.unit).toBe("seconds");
    expect(result.iso).toBe("2023-11-14T22:13:20.000Z");
    expect(result.unixSeconds).toBe(1_700_000_000);
    expect(result.unixMilliseconds).toBe(1_700_000_000_000);
    expect(result.utc).toContain("2023");
    expect(result.utc).toContain("UTC");
    expect(result.local).toBeTruthy();
    expect(result.relative).toMatch(/ago/i);
  });

  it("converts Unix milliseconds to dates", () => {
    const auto = convertTimestamp("1700000000000", "auto", NOW);
    expect(auto.unit).toBe("milliseconds");
    expect(auto.iso).toBe("2023-11-14T22:13:20.000Z");

    const explicit = convertTimestamp("1500", "milliseconds", NOW);
    expect(explicit.iso).toBe("1970-01-01T00:00:01.500Z");
    expect(explicit.unixSeconds).toBe(1);
    expect(explicit.unixMilliseconds).toBe(1500);
  });

  it("handles zero and negative timestamps", () => {
    expect(convertTimestamp("0", "auto", NOW).iso).toBe("1970-01-01T00:00:00.000Z");
    expect(convertTimestamp("-1", "auto", NOW).iso).toBe("1969-12-31T23:59:59.000Z");
  });

  it("treats values of 100 billion or more as milliseconds in auto mode", () => {
    expect(convertTimestamp("99999999999", "auto", NOW).unit).toBe("seconds");
    expect(convertTimestamp("100000000000", "auto", NOW).unit).toBe("milliseconds");
  });

  it("supports the full JavaScript Date range and rejects values outside it", () => {
    expect(convertTimestamp("8640000000000000", "milliseconds", NOW).iso).toBe(
      "+275760-09-13T00:00:00.000Z",
    );
    expect(() => convertTimestamp("8640000000000001", "milliseconds", NOW)).toThrowError(
      /outside the supported date range/i,
    );
    expect(convertTimestamp("1700000000000", "seconds", NOW).unit).toBe("seconds");
    expect(convertTimestamp("1700000000000", "seconds", NOW).iso).not.toBe(
      "2023-11-14T22:13:20.000Z",
    );
    expect(() => convertTimestamp("9000000000000", "seconds", NOW)).toThrowError(TimestampError);
    expect(() => convertTimestamp("999999999999999999999", "auto", NOW)).toThrowError(
      /too large|outside/i,
    );
  });

  it("rejects invalid timestamp input", () => {
    expect(() => convertTimestamp("")).toThrowError(/enter a unix timestamp/i);
    expect(() => convertTimestamp("   ")).toThrowError(TimestampError);
    expect(() => convertTimestamp("2026-01-01")).toThrowError(/whole number/i);
    expect(() => convertTimestamp("12.5")).toThrowError(/whole number/i);
    expect(() => convertTimestamp("1e6")).toThrowError(/whole number/i);
    expect(() => convertTimestamp("abc")).toThrowError(TimestampError);
  });

  it("converts dates to timestamps", () => {
    const date = new Date("2023-11-14T22:13:20.000Z");
    const result = dateToTimestamp(date, NOW);
    expect(result.unixSeconds).toBe(1_700_000_000);
    expect(result.unixMilliseconds).toBe(1_700_000_000_000);
    expect(result.iso).toBe("2023-11-14T22:13:20.000Z");
    expect(() => dateToTimestamp(new Date("nope"))).toThrowError(TimestampError);
  });

  it("formats relative time in both directions", () => {
    expect(formatRelativeTime(NOW, NOW)).toBe("just now");
    expect(formatRelativeTime(NOW - 30_000, NOW)).toBe("30 seconds ago");
    expect(formatRelativeTime(NOW - 2 * 86_400_000, NOW)).toBe("2 days ago");
    expect(formatRelativeTime(NOW + 3 * 3_600_000, NOW)).toBe("in 3 hours");
    expect(formatRelativeTime(NOW - 2 * 31_536_000_000, NOW)).toBe("2 years ago");
  });

  it("parses local date-time input strictly", () => {
    const date = parseLocalDateInput("2024-06-15T14:30");
    expect(date.getFullYear()).toBe(2024);
    expect(date.getMonth()).toBe(5);
    expect(date.getDate()).toBe(15);
    expect(date.getHours()).toBe(14);
    expect(date.getMinutes()).toBe(30);

    const withSeconds = parseLocalDateInput("2024-06-15T14:30:45");
    expect(withSeconds.getSeconds()).toBe(45);
  });

  it("rejects empty, malformed, or impossible local dates", () => {
    expect(() => parseLocalDateInput("")).toThrowError(/pick a date/i);
    expect(() => parseLocalDateInput("tomorrow")).toThrowError(/YYYY-MM-DDTHH:mm/);
    expect(() => parseLocalDateInput("2024-06-15")).toThrowError(TimestampError);
    expect(() => parseLocalDateInput("2024-02-30T10:00")).toThrowError(/does not exist/i);
    expect(() => parseLocalDateInput("2024-06-15T25:00")).toThrowError(TimestampError);
  });
});
