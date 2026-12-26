"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AlertCircle, Fingerprint, Lock, RefreshCw } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  MAX_UUID_COUNT,
  MIN_UUID_COUNT,
  generateUuids,
  validateUuidCount,
} from "@/lib/tool-logic/uuid";
import { formatNumber } from "@/lib/utils";

const DEFAULT_COUNT = 5;

function formatUuid(uuid: string, uppercase: boolean, hyphens: boolean): string {
  const value = hyphens ? uuid : uuid.replace(/-/g, "");
  return uppercase ? value.toUpperCase() : value;
}

export default function UuidGenerator() {
  const [countInput, setCountInput] = useState(String(DEFAULT_COUNT));
  const [uuids, setUuids] = useState<string[]>([]);
  const [uppercase, setUppercase] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setUuids(generateUuids(DEFAULT_COUNT));
      } catch (generationError) {
        setError(
          generationError instanceof Error
            ? generationError.message
            : "Could not generate UUIDs in this browser.",
        );
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const formatted = useMemo(
    () => uuids.map((uuid) => formatUuid(uuid, uppercase, hyphens)),
    [hyphens, uppercase, uuids],
  );

  const copyAll = formatted.join("\n");

  const handleGenerate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = countInput.trim() === "" ? Number.NaN : Number(countInput);
    const validationError = validateUuidCount(parsed);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setUuids(generateUuids(parsed));
      setError(null);
    } catch (generationError) {
      setError(
        generationError instanceof Error
          ? generationError.message
          : "Could not generate UUIDs in this browser.",
      );
    }
  };

  return (
    <div>
      <form
        onSubmit={handleGenerate}
        noValidate
        className="rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap items-end gap-x-7 gap-y-4">
            <div>
              <label
                htmlFor="uuid-count"
                className="block font-mono text-[10.5px] font-semibold uppercase tracking-[0.13em] text-muted"
              >
                How many?
              </label>
              <input
                id="uuid-count"
                type="number"
                min={MIN_UUID_COUNT}
                max={MAX_UUID_COUNT}
                step={1}
                inputMode="numeric"
                value={countInput}
                onChange={(event) => setCountInput(event.target.value)}
                aria-describedby="uuid-count-hint"
                className="input mt-2 h-10 w-24 text-center font-mono text-sm tabular-nums"
              />
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pb-2">
              <Switch checked={uppercase} onChange={setUppercase} label="Uppercase letters" />
              <Switch
                checked={!hyphens}
                onChange={(remove) => setHyphens(!remove)}
                label="Remove hyphens"
              />
            </div>
          </div>

          <Button type="submit" variant="primary" className="h-10 self-start px-4 lg:self-auto">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Generate
          </Button>
        </div>

        <p id="uuid-count-hint" className="mt-3.5 text-xs leading-relaxed text-muted">
          Choose between {MIN_UUID_COUNT} and {MAX_UUID_COUNT} values. Version 4 UUIDs use secure
          random numbers from your browser.
        </p>

        {error && (
          <div className="alert alert-error mt-4" role="alert">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{error}</p>
          </div>
        )}
      </form>

      <div className="panel mt-4">
        <div className="panel-head">
          <span className="panel-label">
            <Fingerprint className="h-3.5 w-3.5" aria-hidden="true" />
            Generated UUIDs
            <span className="rounded-md border border-border bg-surface px-1.5 py-0.5 text-[9.5px] tracking-[0.08em] text-muted">
              {formatted.length || "—"}
            </span>
          </span>
          <CopyButton
            text={copyAll}
            label="Copy all"
            copiedLabel="Copied all"
            size="sm"
            disabled={formatted.length === 0}
          />
        </div>

        <ul
          className="scroll-slim max-h-[430px] divide-y divide-border overflow-y-auto"
          aria-label="Generated UUID values"
        >
          {formatted.length > 0 ? (
            formatted.map((uuid, index) => (
              <li
                key={uuids[index]}
                className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-2/50 sm:px-5"
              >
                <span className="w-6 shrink-0 font-mono text-[11px] tabular-nums text-muted/60" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <code className="min-w-0 flex-1 break-all font-mono text-[12.5px] tracking-[-0.01em] text-foreground sm:text-[13.5px]">
                  {uuid}
                </code>
                <CopyButton
                  text={uuid}
                  label={`Copy UUID ${index + 1}`}
                  iconOnly
                  variant="ghost"
                  size="sm"
                  className="shrink-0 opacity-70 transition-opacity group-hover:opacity-100"
                />
              </li>
            ))
          ) : !error ? (
            Array.from({ length: DEFAULT_COUNT }).map((_, index) => (
              <li key={index} className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
                <span className="h-3 w-5 animate-pulse rounded bg-surface-3" />
                <span className="h-3.5 w-72 max-w-[72%] animate-pulse rounded bg-surface-3" />
              </li>
            ))
          ) : (
            <li className="px-5 py-10 text-center text-sm text-muted">
              No UUIDs yet. Choose a count and press Generate.
            </li>
          )}
        </ul>

        <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted sm:px-5">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3 w-3" aria-hidden="true" />
            Generated locally with crypto.getRandomValues().
          </span>
          <span className="hidden font-mono text-[11px] sm:inline">RFC 4122 · v4</span>
        </div>
      </div>

      {formatted.length > 0 && (
        <p className="mt-3 text-center font-mono text-[11px] text-muted/80">
          {formatNumber(formatted.length)} {formatted.length === 1 ? "value" : "values"} ·{" "}
          {formatNumber(formatted.join("\n").length)} characters total
        </p>
      )}
    </div>
  );
}
