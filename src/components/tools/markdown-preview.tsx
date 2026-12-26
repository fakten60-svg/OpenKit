"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Eye, FileText, RotateCcw, ShieldCheck, Trash2 } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { getMarkdownStats, renderSafeMarkdown } from "@/lib/tool-logic/markdown";
import { formatNumber } from "@/lib/utils";

const SAMPLE_MARKDOWN = [
  "# Welcome to DevKit",
  "",
  "Write **Markdown** on the left and see the result here. Everything renders instantly in your browser.",
  "",
  "## What you can do",
  "",
  "- Draft README files and documentation",
  "- Check tables and task lists before you publish",
  "- Copy clean, sanitized HTML into your project",
  "",
  "> Tip: switch themes from the header. The preview follows the page theme.",
  "",
  "### Task list",
  "",
  "- [x] Write a clear intro",
  "- [ ] Add installation steps",
  "",
  "### Code block",
  "",
  "```ts",
  "const greet = (name: string) => `Hello, ${name}!`;",
  'console.log(greet("developer"));',
  "```",
  "",
  "| Feature | Status |",
  "| --- | --- |",
  "| Live preview | Ready |",
  "| Runs locally | Always |",
  "",
  "[Learn more about Markdown](https://commonmark.org/help/)",
].join("\n");

export default function MarkdownPreview() {
  const [markdown, setMarkdown] = useState(SAMPLE_MARKDOWN);
  const [html, setHtml] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setHtml(renderSafeMarkdown(markdown));
  }, [markdown]);

  const stats = useMemo(() => getMarkdownStats(markdown), [markdown]);
  const isEmpty = markdown.trim() === "";

  const clear = () => {
    setMarkdown("");
    inputRef.current?.focus();
  };

  const loadSample = () => setMarkdown(SAMPLE_MARKDOWN);

  return (
    <div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel panel-focus flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              Markdown
            </span>
            <div className="flex items-center gap-0.5">
              <Button variant="ghost" size="sm" onClick={loadSample} title="Load sample Markdown">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Sample</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={clear}
                disabled={!markdown}
                title="Clear Markdown"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Clear</span>
              </Button>
            </div>
          </div>

          <textarea
            ref={inputRef}
            value={markdown}
            onChange={(event) => setMarkdown(event.target.value)}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            aria-label="Markdown input"
            placeholder="Write Markdown here…"
            className="code-area scroll-slim min-h-[420px] flex-1 lg:min-h-[558px]"
          />

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
              GitHub-flavored Markdown
            </span>
            <span className="shrink-0 font-mono text-[11px] tabular-nums">
              {formatNumber(stats.words)} words · {formatNumber(stats.characters)} chars ·{" "}
              {stats.lines} {stats.lines === 1 ? "line" : "lines"}
            </span>
          </div>
        </div>

        <div className="panel flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              Preview
            </span>
            <CopyButton text={html} label="Copy HTML" copiedLabel="Copied" size="sm" />
          </div>

          <div
            className="scroll-slim flex-1 p-5 sm:p-6 lg:h-[558px] lg:overflow-y-auto"
            aria-label="Rendered Markdown preview"
          >
            {isEmpty ? (
              <div className="flex h-full min-h-[280px] flex-col items-center justify-center text-center">
                <span className="grid h-12 w-12 place-items-center rounded-2xl border border-border bg-surface-2 text-muted">
                  <Eye className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-4 text-sm font-semibold text-foreground">Nothing to preview yet</p>
                <p className="mt-1.5 max-w-xs text-[13px] leading-relaxed text-muted">
                  Write some Markdown in the editor and the rendered result will appear here.
                </p>
              </div>
            ) : html ? (
              <div className="markdown-body" dangerouslySetInnerHTML={{ __html: html }} />
            ) : (
              <div className="flex min-h-[280px] items-center justify-center gap-2.5 text-sm text-muted">
                <span
                  className="h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent"
                  aria-hidden="true"
                />
                Rendering preview…
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="font-medium">
              {stats.words === 0
                ? "0 min read"
                : `${stats.readingTimeMinutes} min read at 200 words per minute`}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1.5">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              HTML sanitized
            </span>
          </div>
        </div>
      </div>

      <p className="mt-3 text-center font-mono text-[11px] text-muted/80">
        Raw HTML is cleaned before preview. Scripts and event handlers are removed.
      </p>
    </div>
  );
}
