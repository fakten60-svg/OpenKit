"use client";

import { useMemo, useRef, useState } from "react";
import { Hash, RotateCcw, Trash2, TriangleAlert, Type } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { HASH_ALGORITHMS, HASH_INFO, hashAll } from "@/lib/tool-logic/hash";
import { byteLength, cn, formatBytes, formatNumber } from "@/lib/utils";

const SAMPLE_TEXT = "hello";

export default function HashGenerator() {
  const [text, setText] = useState(SAMPLE_TEXT);
  const [uppercase, setUppercase] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const hashes = useMemo(() => hashAll(text, { uppercase }), [text, uppercase]);
  const copyAll = useMemo(
    () => HASH_ALGORITHMS.map((algorithm) => `${algorithm}: ${hashes[algorithm]}`).join("\n"),
    [hashes],
  );

  const isEmpty = text.length === 0;
  const lineCount = text === "" ? 0 : text.split(/\r\n|\r|\n/).length;

  const clear = () => {
    setText("");
    inputRef.current?.focus();
  };

  const loadSample = () => setText(SAMPLE_TEXT);

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <Switch checked={uppercase} onChange={setUppercase} label="Uppercase hex" />
        <span className="text-xs text-muted">Hashes update as you type · input is read as UTF-8</span>
      </div>

      <div className="panel panel-focus">
        <div className="panel-head">
          <span className="panel-label">
            <Type className="h-3.5 w-3.5" aria-hidden="true" />
            Input text
          </span>
          <div className="flex items-center gap-0.5">
            <Button variant="ghost" size="sm" onClick={loadSample} title="Load sample text">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sample</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={clear} disabled={!text} title="Clear input">
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Clear</span>
            </Button>
          </div>
        </div>

        <textarea
          ref={inputRef}
          value={text}
          onChange={(event) => setText(event.target.value)}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-label="Text to hash"
          placeholder="Type or paste text to hash…"
          className="code-area scroll-slim min-h-[150px] resize-y font-sans text-[14.5px] leading-relaxed"
        />

        <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span
              className={cn("h-1.5 w-1.5 rounded-full", isEmpty ? "bg-border-strong" : "bg-success")}
              aria-hidden="true"
            />
            {isEmpty ? "Hashing empty input (0 bytes)" : "Hashing as UTF-8 bytes"}
          </span>
          <span className="shrink-0 font-mono text-[11px] tabular-nums">
            {formatNumber(text.length)} chars · {formatBytes(byteLength(text))} · {lineCount}{" "}
            {lineCount === 1 ? "line" : "lines"}
          </span>
        </div>
      </div>

      <div className="panel mt-4">
        <div className="panel-head">
          <span className="panel-label">
            <Hash className="h-3.5 w-3.5" aria-hidden="true" />
            Generated hashes
            <span className="rounded-md border border-border bg-surface px-1.5 py-0.5 text-[9.5px] tracking-[0.06em] text-muted">
              {HASH_ALGORITHMS.length} algorithms
            </span>
          </span>
          <CopyButton text={copyAll} label="Copy all" copiedLabel="Copied all" size="sm" />
        </div>

        <ul className="divide-y divide-border" aria-live="polite">
          {HASH_ALGORITHMS.map((algorithm) => {
            const info = HASH_INFO[algorithm];
            return (
              <li key={algorithm} className="px-4 py-4 transition-colors hover:bg-surface-2/30 sm:px-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[12.5px] font-semibold tracking-[-0.01em] text-foreground">
                      {algorithm}
                    </span>
                    <span className="rounded-md border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-muted">
                      {info.bits} bit
                    </span>
                    {info.legacy && (
                      <span className="rounded-md border border-warning-border bg-warning-soft px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-warning">
                        Legacy
                      </span>
                    )}
                  </div>
                  <CopyButton
                    text={hashes[algorithm]}
                    label={`Copy ${algorithm} hash`}
                    iconOnly
                    variant="ghost"
                    size="sm"
                    className="-my-1 shrink-0"
                  />
                </div>
                <code className="mt-2 block break-all font-mono text-[12px] leading-relaxed text-foreground/90 sm:text-[12.5px]">
                  {hashes[algorithm]}
                </code>
                <p className="mt-2 text-[11.5px] leading-relaxed text-muted">{info.note}</p>
              </li>
            );
          })}
        </ul>

        <div className="flex items-start gap-2.5 border-t border-border bg-surface-2/40 px-4 py-3 text-[11.5px] leading-relaxed text-muted sm:px-5">
          <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />
          <p>
            MD5 and SHA-1 are fast legacy hashes. Do not use them for passwords, signatures, or other
            security decisions. Use SHA-256 or stronger.
          </p>
        </div>
      </div>
    </div>
  );
}
