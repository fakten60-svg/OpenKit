"use client";

import { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Braces,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { validateJson } from "@/lib/tool-logic/json";
import { byteLength, cn, formatBytes, formatNumber } from "@/lib/utils";

const SAMPLE_JSON = `{
  "service": "devkit",
  "valid": true,
  "tools": 15,
  "signupRequired": false,
  "tags": ["json", "validator", "local"]
}`;

function ReportStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface-2/50 p-3.5">
      <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
        {label}
      </dt>
      <dd className="mt-1 text-[17px] font-semibold capitalize tabular-nums tracking-[-0.02em] text-foreground">
        {value}
      </dd>
    </div>
  );
}

export default function JsonValidator() {
  const [input, setInput] = useState(SAMPLE_JSON);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const isEmpty = input.trim() === "";
  const validation = useMemo(() => validateJson(input), [input]);
  const stats = validation.valid ? validation.stats : null;
  const error = !validation.valid ? validation : null;

  const lineCount = input === "" ? 0 : input.split(/\r\n|\r|\n/).length;
  const sizeBytes = byteLength(input);

  const report = useMemo(() => {
    if (isEmpty) return "";
    if (validation.valid && stats) {
      return JSON.stringify(
        {
          valid: true,
          type: stats.type,
          keys: stats.keys,
          arrayItems: stats.items,
          maxDepth: stats.depth,
          totalValues: stats.nodes,
          bytes: sizeBytes,
        },
        null,
        2,
      );
    }
    return JSON.stringify(
      {
        valid: false,
        error: error?.error,
        ...(typeof error?.line === "number" ? { line: error.line } : {}),
        ...(typeof error?.column === "number" ? { column: error.column } : {}),
      },
      null,
      2,
    );
  }, [error, isEmpty, sizeBytes, stats, validation.valid]);

  const loadSample = () => setInput(SAMPLE_JSON);
  const clear = () => {
    setInput("");
    inputRef.current?.focus();
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1.12fr_0.88fr]">
      <div className="panel panel-focus flex flex-col">
        <div className="panel-head">
          <span className="panel-label">
            <Braces className="h-3.5 w-3.5" aria-hidden="true" />
            Input
          </span>
          <div className="flex items-center gap-0.5">
            <Button variant="ghost" size="sm" onClick={loadSample} title="Load sample JSON">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sample</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={clear} disabled={!input} title="Clear input">
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Clear</span>
            </Button>
          </div>
        </div>

        <textarea
          ref={inputRef}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          wrap="off"
          aria-label="JSON to validate"
          aria-describedby="json-validation-status"
          placeholder='Paste JSON here, for example {"valid": true}'
          className="code-area scroll-slim min-h-[360px] flex-1 lg:min-h-[500px]"
        />

        <div
          id="json-validation-status"
          className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted"
        >
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                isEmpty ? "bg-border-strong" : validation.valid ? "bg-success" : "bg-danger",
              )}
              aria-hidden="true"
            />
            {isEmpty ? "Waiting for input" : validation.valid ? "Valid JSON" : "Invalid JSON"}
          </span>
          <span className="font-mono text-[11px] tabular-nums">
            {formatNumber(input.length)} chars · {lineCount} {lineCount === 1 ? "line" : "lines"}
          </span>
        </div>
      </div>

      <div className="panel flex flex-col">
        <div className="panel-head">
          <span className="panel-label">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Validation report
          </span>
          <CopyButton text={report} label="Copy report" copiedLabel="Copied" size="sm" />
        </div>

        <div className="flex flex-1 flex-col p-5 sm:p-6" aria-live="polite">
          {isEmpty ? (
            <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-2xl border border-border bg-surface-2 text-muted">
                <Braces className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-base font-semibold tracking-[-0.015em] text-foreground">
                Waiting for JSON
              </h2>
              <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-muted">
                Paste JSON into the editor to check its syntax and structure.
              </p>
            </div>
          ) : validation.valid && stats ? (
            <div role="status">
              <div className="flex items-start gap-3.5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-success-border bg-success-soft text-success">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-lg font-semibold tracking-[-0.02em] text-foreground">
                    Valid JSON
                  </h2>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted">
                    No syntax errors found. This document is well-formed.
                  </p>
                </div>
              </div>

              <dl className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
                <ReportStat label="Top-level type" value={stats.type} />
                <ReportStat label="Bytes" value={formatBytes(sizeBytes)} />
                <ReportStat label="Object keys" value={formatNumber(stats.keys)} />
                <ReportStat label="Array items" value={formatNumber(stats.items)} />
                <ReportStat label="Max depth" value={formatNumber(stats.depth)} />
                <ReportStat label="Total values" value={formatNumber(stats.nodes)} />
              </dl>

              <div className="alert alert-success mt-5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>
                  The browser&apos;s <code className="font-mono text-[11.5px]">JSON.parse()</code> can
                  read this document without errors.
                </p>
              </div>
            </div>
          ) : error ? (
            <div role="alert">
              <div className="flex items-start gap-3.5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-danger-border bg-danger-soft text-danger">
                  <AlertCircle className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-lg font-semibold tracking-[-0.02em] text-foreground">
                    Invalid JSON
                  </h2>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted">
                    The parser stopped before it reached the end.
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-danger-border bg-danger-soft p-4">
                <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.13em] text-danger/80">
                  Parser message
                </p>
                <p className="mt-1.5 break-words font-mono text-[12.5px] leading-relaxed text-danger">
                  {error.error}
                </p>
                {typeof error.line === "number" && (
                  <p className="mt-3 inline-flex items-center gap-2 rounded-md border border-danger-border bg-surface/70 px-2.5 py-1.5 font-mono text-[11px] font-medium text-danger">
                    <span>Line {error.line}</span>
                    {typeof error.column === "number" && (
                      <>
                        <span className="text-danger/40">/</span>
                        <span>Column {error.column}</span>
                      </>
                    )}
                  </p>
                )}
              </div>

              <div className="mt-5 rounded-xl border border-border bg-surface-2/50 p-4">
                <p className="text-xs font-semibold text-foreground">What to check</p>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-[13px] leading-relaxed text-muted marker:text-muted/60">
                  <li>Look for a missing or extra comma between items.</li>
                  <li>Keys and text values must use double quotes.</li>
                  <li>Close every bracket and brace in the right order.</li>
                </ul>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
