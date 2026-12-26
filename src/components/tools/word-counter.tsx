"use client";

import { useMemo, useRef, useState } from "react";
import { Hash, RotateCcw, Trash2, Type } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { analyzeText, topKeywords } from "@/lib/tool-logic/word";
import { cn, formatNumber } from "@/lib/utils";

const SAMPLE_TEXT =
  "DevKit is a collection of small, fast developer tools that run in your browser. Paste text here or start typing to see live counts for words, characters, sentences, reading time, and keywords. Clear, simple tools leave more time for the work that matters.";

function StatCard({
  label,
  value,
  featured = false,
}: {
  label: string;
  value: string;
  featured?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border p-4",
        featured
          ? "border-transparent bg-foreground text-background shadow-sm"
          : "border-border bg-surface-2/50",
      )}
    >
      <dt
        className={cn(
          "font-mono text-[10px] font-semibold uppercase tracking-[0.12em]",
          featured ? "text-background/60" : "text-muted",
        )}
      >
        {label}
      </dt>
      <dd className="mt-2 text-[28px] font-semibold leading-none tracking-[-0.04em] tabular-nums sm:text-[32px]">
        {value}
      </dd>
    </div>
  );
}

function SecondaryStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 text-[12.5px]">
      <dt className="text-muted">{label}</dt>
      <dd className="font-mono font-medium tabular-nums text-foreground">{value}</dd>
    </div>
  );
}

export default function WordCounter() {
  const [text, setText] = useState(SAMPLE_TEXT);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const stats = useMemo(() => analyzeText(text), [text]);
  const keywords = useMemo(() => topKeywords(text, 8), [text]);
  const isEmpty = text.trim() === "";

  const loadSample = () => setText(SAMPLE_TEXT);
  const clear = () => {
    setText("");
    inputRef.current?.focus();
  };

  return (
    <div>
      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="panel panel-focus flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <Type className="h-3.5 w-3.5" aria-hidden="true" />
              Your text
            </span>
            <div className="flex items-center gap-0.5">
              <CopyButton
                text={text}
                label="Copy text"
                copiedLabel="Copied"
                iconOnly
                variant="ghost"
                size="sm"
              />
              <Button variant="ghost" size="sm" onClick={loadSample} title="Load sample text">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Sample</span>
              </Button>
              <Button variant="ghost" size="sm" onClick={clear} disabled={!text} title="Clear text">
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
            aria-label="Text to count"
            placeholder="Start typing or paste text here…"
            className="code-area scroll-slim min-h-[380px] flex-1 font-sans text-[14.5px] leading-[1.85] lg:min-h-[540px]"
          />

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span
                className={cn("h-1.5 w-1.5 rounded-full", isEmpty ? "bg-border-strong" : "bg-success")}
                aria-hidden="true"
              />
              {isEmpty ? "Waiting for text" : "Counts update as you type"}
            </span>
            <span className="shrink-0 font-mono text-[11px] tabular-nums">
              {formatNumber(stats.characters)} chars · {stats.lines} {stats.lines === 1 ? "line" : "lines"}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="panel">
            <div className="panel-head">
              <span className="panel-label">
                <Type className="h-3.5 w-3.5" aria-hidden="true" />
                Live counts
              </span>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted">
                Real-time
              </span>
            </div>

            <div className="p-4 sm:p-5">
              <dl className="grid grid-cols-2 gap-2.5" aria-live="polite">
                <StatCard label="Words" value={formatNumber(stats.words)} featured />
                <StatCard label="Characters" value={formatNumber(stats.characters)} />
                <StatCard label="Sentences" value={formatNumber(stats.sentences)} />
                <StatCard
                  label="Reading time"
                  value={`${stats.readingTimeMinutes} min`}
                />
              </dl>

              <dl className="mt-5 space-y-2.5 border-t border-border pt-4">
                <SecondaryStat
                  label="Characters (no spaces)"
                  value={formatNumber(stats.charactersNoSpaces)}
                />
                <SecondaryStat label="Paragraphs" value={formatNumber(stats.paragraphs)} />
                <SecondaryStat label="Lines" value={formatNumber(stats.lines)} />
                <SecondaryStat label="Unique words" value={formatNumber(stats.uniqueWords)} />
                <SecondaryStat
                  label="Speaking time"
                  value={`${stats.speakingTimeMinutes} min`}
                />
              </dl>
            </div>
          </div>

          <div className="panel flex flex-1 flex-col">
            <div className="panel-head">
              <span className="panel-label">
                <Hash className="h-3.5 w-3.5" aria-hidden="true" />
                Top keywords
                <span className="rounded-md border border-border bg-surface px-1.5 py-0.5 text-[9.5px] tracking-[0.06em] text-muted">
                  {keywords.length}
                </span>
              </span>
            </div>

            <div className="flex flex-1 flex-col p-4 sm:p-5">
              {keywords.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border px-4 py-7 text-center">
                  <p className="text-sm font-medium text-foreground">No keywords yet</p>
                  <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted">
                    Add a few words to see which ones you use most. Common words such as “the” and
                    “and” are ignored.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap gap-2">
                    {keywords.map((keyword, index) => (
                      <span
                        key={keyword.word}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12.5px]",
                          index === 0
                            ? "border-accent/30 bg-accent-soft text-foreground"
                            : "border-border bg-surface-2/50 text-foreground/85",
                        )}
                      >
                        <span className="font-medium">{keyword.word}</span>
                        <span
                          className={cn(
                            "rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums",
                            index === 0
                              ? "bg-accent text-accent-foreground"
                              : "border border-border bg-surface text-muted",
                          )}
                        >
                          {keyword.count}
                        </span>
                      </span>
                    ))}
                  </div>
                  <p className="mt-3.5 text-[11.5px] leading-relaxed text-muted">
                    Stop words, numbers, and words shorter than three letters are left out.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <p className="mt-3 text-center font-mono text-[11px] leading-relaxed text-muted/80">
        Reading time assumes 200 words per minute. Speaking time assumes 130 words per minute.
      </p>
    </div>
  );
}
