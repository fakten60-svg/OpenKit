"use client";

import { useMemo, useRef, useState } from "react";
import { CaseSensitive, RotateCcw, Trash2 } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { TEXT_CASE_OPTIONS, convertAllCases } from "@/lib/tool-logic/text-case";
import { cn, formatNumber } from "@/lib/utils";

const SAMPLE_TEXT = "DevKit makes small developer tools";

export default function TextCaseConverter() {
  const [input, setInput] = useState(SAMPLE_TEXT);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const results = useMemo(() => convertAllCases(input), [input]);
  const isEmpty = input.trim() === "";

  const loadSample = () => setInput(SAMPLE_TEXT);
  const clear = () => {
    setInput("");
    inputRef.current?.focus();
  };

  return (
    <div>
      <div className="panel panel-focus">
        <div className="panel-head">
          <span className="panel-label">
            <CaseSensitive className="h-3.5 w-3.5" aria-hidden="true" />
            Text to convert
          </span>
          <div className="flex items-center gap-0.5">
            <Button variant="ghost" size="sm" onClick={loadSample} title="Load sample text">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sample</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={clear} disabled={!input} title="Clear text">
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
          aria-label="Text to convert between cases"
          placeholder="Type or paste a word, phrase, or identifier…"
          className="code-area scroll-slim min-h-[170px] resize-y text-[14px] leading-relaxed"
        />

        <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span
              className={cn("h-1.5 w-1.5 rounded-full", isEmpty ? "bg-border-strong" : "bg-success")}
              aria-hidden="true"
            />
            {isEmpty ? "Waiting for text" : "All styles update as you type"}
          </span>
          <span className="shrink-0 font-mono text-[11px] tabular-nums">
            {formatNumber(Array.from(input).length)} chars
          </span>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((result) => (
          <div
            key={result.id}
            className="flex flex-col rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted">
                {result.label}
              </span>
              <CopyButton
                text={result.value}
                label={`Copy ${result.label}`}
                iconOnly
                variant="ghost"
                size="sm"
                className="-my-1 -mr-1 h-7 w-7 shrink-0"
              />
            </div>
            <p
              className={cn(
                "mt-2 min-h-[2.5rem] break-words font-mono text-[13px] leading-relaxed",
                result.value ? "text-foreground" : "text-muted/60",
              )}
            >
              {result.value || "—"}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-3 text-center font-mono text-[11px] leading-relaxed text-muted/80">
        {TEXT_CASE_OPTIONS.length} styles · camelCase, PascalCase, and acronyms are split into
        words. lower case and UPPER CASE keep punctuation.
      </p>
    </div>
  );
}
