"use client";

import { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeftRight,
  Check,
  Download,
  FileDiff,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { DiffToolError, diffLines } from "@/lib/tool-logic/diff";
import { cn, downloadTextFile, formatNumber } from "@/lib/utils";

const SAMPLE_ORIGINAL = `# DevKit release notes

- JSON Formatter and JSON Validator
- UUID Generator
- Base64 Encoder / Decoder
- Hash Generator with MD5, SHA-1, and SHA-256

Run all tools in your browser.`;

const SAMPLE_CHANGED = `# DevKit release notes

- JSON Formatter and JSON Validator
- UUID Generator and QR Code Generator
- Base64 Encoder / Decoder
- Hash Generator with MD5, SHA-1, SHA-256, and SHA3-256
- Diff Checker

Run all 20 tools in your browser. No uploads.`;

function countLines(text: string): number {
  return text === "" ? 0 : text.split(/\r\n?|\n/).length;
}

export default function DiffChecker() {
  const [original, setOriginal] = useState(SAMPLE_ORIGINAL);
  const [changed, setChanged] = useState(SAMPLE_CHANGED);
  const originalRef = useRef<HTMLTextAreaElement>(null);

  const comparison = useMemo(() => {
    try {
      return { result: diffLines(original, changed), error: null as string | null };
    } catch (error) {
      return {
        result: null,
        error: error instanceof DiffToolError ? error.message : "Could not compare these texts.",
      };
    }
  }, [original, changed]);

  const result = comparison.result;
  const error = comparison.error;
  const bothEmpty = original === "" && changed === "";

  const loadSample = () => {
    setOriginal(SAMPLE_ORIGINAL);
    setChanged(SAMPLE_CHANGED);
  };

  const clear = () => {
    setOriginal("");
    setChanged("");
    originalRef.current?.focus();
  };

  const swap = () => {
    setOriginal(changed);
    setChanged(original);
  };

  const download = () => {
    if (!result?.changed) return;
    downloadTextFile("devkit-changes.diff", result.unified, "text/x-diff;charset=utf-8");
  };

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <p className="text-xs leading-relaxed text-muted">
          Line endings (CRLF or LF) and one trailing newline are ignored. The limit is 2,000 lines
          per side.
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button variant="ghost" size="sm" onClick={loadSample} title="Load sample texts">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Sample
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={clear}
            disabled={bothEmpty}
            title="Clear both texts"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={swap}
            disabled={original === changed}
            title="Swap the original and changed texts"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            Swap sides
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel panel-focus flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <FileDiff className="h-3.5 w-3.5" aria-hidden="true" />
              Original
            </span>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted">
              {countLines(original)} {countLines(original) === 1 ? "line" : "lines"}
            </span>
          </div>
          <textarea
            ref={originalRef}
            value={original}
            onChange={(event) => setOriginal(event.target.value)}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            wrap="off"
            aria-label="Original text"
            placeholder="Paste the original text here…"
            className="code-area scroll-slim min-h-[250px] flex-1 lg:min-h-[330px]"
          />
          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  original === "" ? "bg-border-strong" : "bg-danger/70",
                )}
                aria-hidden="true"
              />
              Before changes
            </span>
            <span className="font-mono text-[11px] tabular-nums">
              {formatNumber(original.length)} chars
            </span>
          </div>
        </div>

        <div className="panel panel-focus flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <FileDiff className="h-3.5 w-3.5" aria-hidden="true" />
              Changed
            </span>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted">
              {countLines(changed)} {countLines(changed) === 1 ? "line" : "lines"}
            </span>
          </div>
          <textarea
            value={changed}
            onChange={(event) => setChanged(event.target.value)}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            wrap="off"
            aria-label="Changed text"
            placeholder="Paste the changed text here…"
            className="code-area scroll-slim min-h-[250px] flex-1 lg:min-h-[330px]"
          />
          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  changed === "" ? "bg-border-strong" : "bg-success",
                )}
                aria-hidden="true"
              />
              After changes
            </span>
            <span className="font-mono text-[11px] tabular-nums">
              {formatNumber(changed.length)} chars
            </span>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-error mt-4" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Could not compare these texts</p>
            <p className="mt-0.5 break-words">{error}</p>
          </div>
        </div>
      )}

      <div className="panel mt-4">
        <div className="panel-head">
          <span className="panel-label">
            <FileDiff className="h-3.5 w-3.5" aria-hidden="true" />
            Comparison
            {result && result.changed && (
              <span className="rounded-md border border-border bg-surface px-1.5 py-0.5 text-[9.5px] tracking-[0.08em] text-muted">
                +{result.additions} / -{result.deletions}
              </span>
            )}
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              onClick={download}
              disabled={!result?.changed}
              title="Download a unified diff"
              aria-label="Download unified diff"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Download .diff</span>
            </Button>
            <CopyButton
              text={result?.unified ?? ""}
              label="Copy diff"
              copiedLabel="Copied"
              size="sm"
              disabled={!result?.changed}
            />
          </div>
        </div>

        {error ? (
          <div className="flex min-h-[180px] flex-col items-center justify-center px-6 py-10 text-center">
            <span className="grid h-11 w-11 place-items-center rounded-xl border border-danger-border bg-danger-soft text-danger">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-medium text-foreground">Shorten the input to continue</p>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted">{error}</p>
          </div>
        ) : bothEmpty ? (
          <div className="flex min-h-[180px] flex-col items-center justify-center px-6 py-10 text-center">
            <span className="grid h-11 w-11 place-items-center rounded-xl border border-border bg-surface-2 text-muted">
              <FileDiff className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-medium text-foreground">Paste two texts to compare</p>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted">
              Added lines appear in green and removed lines appear in red, with line numbers for
              both sides.
            </p>
          </div>
        ) : result && !result.changed ? (
          <div className="flex min-h-[180px] flex-col items-center justify-center px-6 py-10 text-center">
            <span className="grid h-11 w-11 place-items-center rounded-xl border border-success-border bg-success-soft text-success">
              <Check className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-medium text-foreground">No differences found</p>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted">
              Both texts have the same {result.unchanged}{" "}
              {result.unchanged === 1 ? "line" : "lines"}.
            </p>
          </div>
        ) : result ? (
          <ol
            className="scroll-slim max-h-[560px] overflow-auto font-mono text-[12.5px] leading-relaxed"
            aria-label="Line by line differences"
          >
            {result.lines.map((line, index) => (
              <li
                key={`${index}-${line.type}`}
                className={cn(
                  "flex items-start border-b border-border/40 last:border-b-0",
                  line.type === "add" && "bg-success-soft/70",
                  line.type === "remove" && "bg-danger-soft/70",
                )}
              >
                <span
                  className="w-7 shrink-0 select-none border-r border-border/50 px-1.5 py-1.5 text-right text-[10.5px] tabular-nums text-muted/60 sm:w-9"
                  aria-hidden="true"
                >
                  {line.oldLine ?? ""}
                </span>
                <span
                  className="w-7 shrink-0 select-none border-r border-border/50 px-1.5 py-1.5 text-right text-[10.5px] tabular-nums text-muted/60 sm:w-9"
                  aria-hidden="true"
                >
                  {line.newLine ?? ""}
                </span>
                <span
                  className={cn(
                    "w-5 shrink-0 select-none py-1.5 text-center font-semibold sm:w-6",
                    line.type === "add"
                      ? "text-success"
                      : line.type === "remove"
                        ? "text-danger"
                        : "text-muted/50",
                  )}
                  aria-hidden="true"
                >
                  {line.type === "add" ? "+" : line.type === "remove" ? "-" : " "}
                </span>
                <span className="min-w-0 flex-1 whitespace-pre-wrap break-words px-1.5 py-1.5 text-foreground/90">
                  <span className="sr-only">
                    {line.type === "add"
                      ? "Added: "
                      : line.type === "remove"
                        ? "Removed: "
                        : "Unchanged: "}
                  </span>
                  {line.text || "\u00a0"}
                </span>
              </li>
            ))}
          </ol>
        ) : null}

        {result && !error && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span aria-live="polite">
              {result.changed ? (
                <>
                  <span className="font-medium text-success">+{result.additions} added</span>
                  <span className="mx-2 text-border-strong">·</span>
                  <span className="font-medium text-danger">-{result.deletions} removed</span>
                  <span className="mx-2 text-border-strong">·</span>
                  <span>{formatNumber(result.unchanged)} unchanged</span>
                </>
              ) : (
                "Identical texts"
              )}
            </span>
            <span className="font-mono text-[11px]">
              {result.lines.length} {result.lines.length === 1 ? "line" : "lines"} compared
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
