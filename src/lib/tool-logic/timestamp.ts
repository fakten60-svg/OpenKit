export type TimestampUnit = "auto" | "seconds" | "milliseconds";
export type ResolvedTimestampUnit = "seconds" | "milliseconds";

export interface TimestampConversion {
  date: Date;
  unit: ResolvedTimestampUnit;
  iso: string;
  utc: string;
  local: string;
  unixSeconds: number;
  unixMilliseconds: number;
  relative: string;
}

export interface DateConversion {
  date: Date;
  iso: string;
  utc: string;
  local: string;
  unixSeconds: number;
  unixMilliseconds: number;
  relative: string;
}

export class TimestampError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TimestampError";
  }
}

// The largest absolute time value a JavaScript Date can represent.
const MAX_DATE_MS = 8_640_000_000_000_000;
// Values at or above this threshold are treated as milliseconds in auto mode.
const AUTO_MILLISECONDS_THRESHOLD = 100_000_000_000;

function formatUtc(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZoneName: "short",
  }).format(date);
}

function formatLocal(date: Date): string {
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZoneName: "short",
  }).format(date);
}

export function formatRelativeTime(targetMs: number, nowMs: number = Date.now()): string {
  const differenceSeconds = Math.round((targetMs - nowMs) / 1000);
  const absolute = Math.abs(differenceSeconds);

  if (absolute < 10) return "just now";

  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  if (absolute < 60) return formatter.format(differenceSeconds, "second");
  if (absolute < 3600) return formatter.format(Math.round(differenceSeconds / 60), "minute");
  if (absolute < 86400) return formatter.format(Math.round(differenceSeconds / 3600), "hour");
  if (absolute < 2_592_000) return formatter.format(Math.round(differenceSeconds / 86400), "day");
  if (absolute < 31_536_000) {
    return formatter.format(Math.round(differenceSeconds / 2_592_000), "month");
  }
  return formatter.format(Math.round(differenceSeconds / 31_536_000), "year");
}

function buildDateParts(date: Date, nowMs: number) {
  const unixMilliseconds = date.getTime();
  return {
    date,
    iso: date.toISOString(),
    utc: formatUtc(date),
    local: formatLocal(date),
    unixSeconds: Math.floor(unixMilliseconds / 1000),
    unixMilliseconds,
    relative: formatRelativeTime(unixMilliseconds, nowMs),
  };
}

export function convertTimestamp(
  value: string,
  unit: TimestampUnit = "auto",
  nowMs: number = Date.now(),
): TimestampConversion {
  const trimmed = value.trim();

  if (trimmed === "") {
    throw new TimestampError("Enter a Unix timestamp.");
  }

  if (!/^-?\d+$/.test(trimmed)) {
    throw new TimestampError(
      "A Unix timestamp must be a whole number. Use the Date to timestamp tab for date strings.",
    );
  }

  const numeric = Number(trimmed);
  if (!Number.isSafeInteger(numeric)) {
    throw new TimestampError("This timestamp is too large to convert.");
  }

  const resolvedUnit: ResolvedTimestampUnit =
    unit === "auto"
      ? Math.abs(numeric) >= AUTO_MILLISECONDS_THRESHOLD
        ? "milliseconds"
        : "seconds"
      : unit;

  const unixMilliseconds = resolvedUnit === "seconds" ? numeric * 1000 : numeric;

  if (!Number.isFinite(unixMilliseconds) || Math.abs(unixMilliseconds) > MAX_DATE_MS) {
    throw new TimestampError(
      "This timestamp is outside the supported date range. Try the other unit.",
    );
  }

  const date = new Date(unixMilliseconds);
  if (Number.isNaN(date.getTime())) {
    throw new TimestampError("This timestamp does not map to a valid date.");
  }

  return { ...buildDateParts(date, nowMs), unit: resolvedUnit };
}

export function dateToTimestamp(date: Date, nowMs: number = Date.now()): DateConversion {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new TimestampError("That date is not valid.");
  }
  return buildDateParts(date, nowMs);
}

export function parseLocalDateInput(value: string): Date {
  const trimmed = value.trim();
  if (trimmed === "") {
    throw new TimestampError("Pick a date and time to convert.");
  }

  const match = trimmed.match(
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/,
  );

  if (!match) {
    throw new TimestampError("Enter the date and time in the picker or as YYYY-MM-DDTHH:mm.");
  }

  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) {
    throw new TimestampError("That date and time does not exist.");
  }

  const [, year, month, day, hour, minute, second = "0"] = match;
  const validComponents =
    date.getFullYear() === Number(year) &&
    date.getMonth() + 1 === Number(month) &&
    date.getDate() === Number(day) &&
    date.getHours() === Number(hour) &&
    date.getMinutes() === Number(minute) &&
    date.getSeconds() === Number(second);

  if (!validComponents) {
    throw new TimestampError("That date and time does not exist. Check the day and hour.");
  }

  return date;
}
