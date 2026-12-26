"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Clock, RefreshCw } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { Select } from "@/components/ui/select";
import {
  TimestampError,
  convertTimestamp,
  dateToTimestamp,
  parseLocalDateInput,
  type TimestampUnit,
} from "@/lib/tool-logic/timestamp";
import { cn } from "@/lib/utils";

type ConversionMode = "toDate" | "toTimestamp";

const UNIT_OPTIONS = [
  { value: "auto", label: "Auto-detect" },
  { value: "seconds", label: "Seconds" },
  { value: "milliseconds", label: "Milliseconds" },
];

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function toLocalDateTimeInput(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

interface ResultRowProps {
  label: string;
  value: string;
  copyText?: string;
  mono?: boolean;
}

function ResultRow({ label, value, copyText, mono = false }: ResultRowProps) {
  return (
    <div className="rounded-xl border border-border bg-surface-2/40 p-3.5">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
          {label}
        </span>
        <CopyButton
          text={copyText ?? value}
          label={`Copy ${label}`}
          iconOnly
          variant="ghost"
          size="sm"
          className="-my-1 -mr-1 h-7 w-7 shrink-0"
        />
      </div>
      <p
        className={cn(
          "mt-1 break-words text-[13.5px] font-medium leading-relaxed text-foreground",
          mono && "font-mono text-[12.5px]",
        )}
      >
        {value}
      </p>
    </div>
  );
}

function BigStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface-2/40 p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
          {label}
        </span>
        <CopyButton
          text={value}
          label={`Copy ${label}`}
          iconOnly
          variant="ghost"
          size="sm"
          className="-my-1 -mr-1 h-7 w-7 shrink-0"
        />
      </div>
      <p className="mt-1.5 break-all font-mono text-[20px] font-semibold leading-tight tracking-[-0.03em] text-foreground sm:text-[22px]">
        {value}
      </p>
    </div>
  );
}

function EmptyResult({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl border border-border bg-surface-2 text-muted">
        <Clock className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="mt-4 text-sm font-semibold text-foreground">{title}</p>
      <p className="mt-1.5 max-w-xs text-[13px] leading-relaxed text-muted">{description}</p>
    </div>
  );
}

function ErrorResult({ error }: { error: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-10 text-center" role="alert">
      <span className="grid h-12 w-12 place-items-center rounded-2xl border border-danger-border bg-danger-soft text-danger">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="mt-4 text-sm font-semibold text-foreground">Could not convert that value</p>
      <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted">{error}</p>
    </div>
  );
}

export default function TimestampConverter() {
  const [mode, setMode] = useState<ConversionMode>("toDate");
  const [timestampInput, setTimestampInput] = useState("");
  const [dateInput, setDateInput] = useState("");
  const [unit, setUnit] = useState<TimestampUnit>("auto");
  const [now, setNow] = useState(0);
  const [timeZone, setTimeZone] = useState("your local time zone");

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      const current = Date.now();
      setNow(current);
      setTimestampInput(String(Math.floor(current / 1000)));
      setDateInput(toLocalDateTimeInput(new Date(current)));
      try {
        setTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone || "your local time zone");
      } catch {
        setTimeZone("your local time zone");
      }
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const timestampResult = useMemo(() => {
    if (now === 0 || timestampInput.trim() === "") {
      return { data: null, error: null as string | null };
    }

    try {
      return {
        data: convertTimestamp(timestampInput, unit, now),
        error: null as string | null,
      };
    } catch (error) {
      return {
        data: null,
        error: error instanceof TimestampError ? error.message : "Could not convert this timestamp.",
      };
    }
  }, [now, timestampInput, unit]);

  const dateResult = useMemo(() => {
    if (now === 0 || dateInput.trim() === "") {
      return { data: null, error: null as string | null };
    }

    try {
      const date = parseLocalDateInput(dateInput);
      return { data: dateToTimestamp(date, now), error: null as string | null };
    } catch (error) {
      return {
        data: null,
        error: error instanceof TimestampError ? error.message : "Could not convert that date.",
      };
    }
  }, [dateInput, now]);

  const activeResult = mode === "toDate" ? timestampResult : dateResult;
  const activeData = activeResult.data;
  const activeError = activeResult.error;
  const readingUnit = mode === "toDate" && timestampResult.data ? timestampResult.data.unit : null;

  const useCurrentTime = () => {
    const current = Date.now();
    setNow(current);
    if (mode === "toDate") {
      setTimestampInput(String(Math.floor(current / 1000)));
    } else {
      setDateInput(toLocalDateTimeInput(new Date(current)));
    }
  };

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <Segmented
          ariaLabel="Conversion direction"
          value={mode}
          onChange={setMode}
          options={[
            { value: "toDate", label: "Timestamp → Date" },
            { value: "toTimestamp", label: "Date → Timestamp" },
          ]}
        />
        <span className="text-xs text-muted">
          {mode === "toDate"
            ? "Turn Unix seconds or milliseconds into a readable date."
            : "Pick a local date and time to get Unix time."}
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="panel panel-focus flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {mode === "toDate" ? "Unix timestamp" : "Local date & time"}
            </span>
            <Button variant="ghost" size="sm" onClick={useCurrentTime} title="Use the current time">
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Now
            </Button>
          </div>

          <div className="flex-1 p-4 sm:p-5">
            {mode === "toDate" ? (
              <>
                <label
                  htmlFor="timestamp-input"
                  className="block font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted"
                >
                  Timestamp
                </label>
                <input
                  id="timestamp-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  spellCheck={false}
                  value={timestampInput}
                  onChange={(event) => setTimestampInput(event.target.value)}
                  aria-invalid={Boolean(timestampResult.error)}
                  placeholder="e.g. 1700000000"
                  className="input mt-2 h-11 font-mono text-[15px]"
                />

                <label
                  htmlFor="timestamp-unit"
                  className="mt-5 block font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted"
                >
                  Unit
                </label>
                <Select
                  id="timestamp-unit"
                  ariaLabel="Timestamp unit"
                  value={unit}
                  onValueChange={(value) => setUnit(value as TimestampUnit)}
                  options={UNIT_OPTIONS}
                  className="mt-2 [&>select]:h-10 [&>select]:text-[13.5px]"
                />
                <p className="mt-2.5 text-xs leading-relaxed text-muted">
                  Auto-detect treats values of 100 billion or more as milliseconds. Negative values
                  are dates before 1970.
                </p>
              </>
            ) : (
              <>
                <label
                  htmlFor="date-input"
                  className="block font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted"
                >
                  Local date and time
                </label>
                <input
                  id="date-input"
                  type="datetime-local"
                  step={1}
                  value={dateInput}
                  onChange={(event) => setDateInput(event.target.value)}
                  aria-invalid={Boolean(dateResult.error)}
                  className="input mt-2 h-11 font-mono text-[13.5px]"
                />
                <p className="mt-2.5 text-xs leading-relaxed text-muted">
                  Uses your device&apos;s time zone ({timeZone}). Pick a date and time directly, or
                  edit the value to include seconds.
                </p>
              </>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  activeError ? "bg-danger" : activeData ? "bg-success" : "bg-border-strong",
                )}
                aria-hidden="true"
              />
              {activeError
                ? "Check the value"
                : activeData
                  ? mode === "toDate"
                    ? `Reading as ${readingUnit ?? "seconds"}`
                    : "Date parsed"
                  : "Waiting for input"}
            </span>
            <span className="hidden shrink-0 font-mono text-[11px] sm:inline">
              {mode === "toDate" ? "Unix epoch" : timeZone}
            </span>
          </div>
        </div>

        <div className="panel flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {mode === "toDate" ? "Converted date" : "Converted timestamp"}
            </span>
            <CopyButton
              text={
                activeData
                  ? mode === "toDate"
                    ? activeData.iso
                    : String(activeData.unixSeconds)
                  : ""
              }
              label={mode === "toDate" ? "Copy ISO" : "Copy seconds"}
              copiedLabel="Copied"
              size="sm"
            />
          </div>

          <div className="flex-1 p-4 sm:p-5" aria-live="polite">
            {activeError ? (
              <ErrorResult error={activeError} />
            ) : !activeData ? (
              <EmptyResult
                title={mode === "toDate" ? "Enter a Unix timestamp" : "Pick a date and time"}
                description={
                  mode === "toDate"
                    ? "Type seconds or milliseconds, or press Now to convert the current time."
                    : "Choose a local date and time, or press Now to convert this moment."
                }
              />
            ) : mode === "toDate" ? (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <BigStat label="Unix seconds" value={String(activeData.unixSeconds)} />
                  <BigStat label="Unix milliseconds" value={String(activeData.unixMilliseconds)} />
                </div>
                <div className="mt-3 space-y-3">
                  <ResultRow label="Local time" value={activeData.local} />
                  <ResultRow label="UTC time" value={activeData.utc} />
                  <ResultRow label="ISO 8601" value={activeData.iso} mono />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface-2/40 px-3.5 py-3 text-[13px] text-muted">
                  <span className="inline-flex items-center gap-2">
                    <Clock className="h-4 w-4 text-accent" aria-hidden="true" />
                    Relative to now:{" "}
                    <span className="font-medium text-foreground">{activeData.relative}</span>
                  </span>
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.08em]">
                    Read as {readingUnit ?? "seconds"}
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <BigStat label="Unix seconds" value={String(activeData.unixSeconds)} />
                  <BigStat label="Unix milliseconds" value={String(activeData.unixMilliseconds)} />
                </div>
                <div className="mt-3 space-y-3">
                  <ResultRow label="ISO 8601 (UTC)" value={activeData.iso} mono />
                  <ResultRow label="UTC time" value={activeData.utc} />
                  <ResultRow label="Local time" value={activeData.local} />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface-2/40 px-3.5 py-3 text-[13px] text-muted">
                  <span className="inline-flex items-center gap-2">
                    <Clock className="h-4 w-4 text-accent" aria-hidden="true" />
                    Relative to now:{" "}
                    <span className="font-medium text-foreground">{activeData.relative}</span>
                  </span>
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.08em]">
                    {timeZone}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
