"use client";

import { useMemo, useRef, useState } from "react";
import { AlertCircle, Code, Download, RotateCcw, Trash2 } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { HtmlToolError, formatHtml } from "@/lib/tool-logic/html";
import { byteLength, cn, downloadTextFile, formatBytes, formatNumber } from "@/lib/utils";

type IndentValue = "2" | "4" | "tab";

const INDENT_OPTIONS = [
  { value: "2", label: "2 spaces" },
  { value: "4", label: "4 spaces" },
  { value: "tab", label: "Tabs" },
];

const SAMPLE_HTML =
  '<div class="card"><h1>Hello, DevKit!</h1><p>Paste your HTML and make it readable. <strong>Inline tags</strong> stay on one line.</p><ul><li>Indent with two spaces, four spaces, or tabs</li><li>Copy or download the result</li></ul><a class="button" href="https://github.com/fakten60-svg/OpenKit">View the source</a></div>';

export default function HtmlFormatter() {
  const [input, setInput] = useState(SAMPLE_HTML);
  const [indent, setIndent] = useState<IndentValue>("2");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const isEmpty = input.trim() === "";

  const result = useMemo(() => {
    if (isEmpty) {
      return { output: "", error: null as string | null };
    }

    try {
      return {
        output: formatHtml(input, {
          indent: indent === "tab" ? "tab" : indent === "4" ? 4 : 2,
        }),
        error: null as string | null,
      };
    } catch (error) {
      return {
        output: "",
        error: error instanceof HtmlToolError ? error.message : "Could not format this HTML.",
      };
    }
  }, [indent, input, isEmpty]);

  const output = result.output;
  const lineCount = input === "" ? 0 : input.split(/\r\n|\r|\n/).length;
  const outputLineCount = output ? output.split(/\r\n|\r|\n/).length : 0;

  const loadSample = () => {
    setInput(SAMPLE_HTML);
    setIndent("2");
  };

  const clear = () => {
    setInput("");
    inputRef.current?.focus();
  };

  const download = () => {
    if (!output) return;
    downloadTextFile("devkit-formatted.html", output, "text/html;charset=utf-8");
  };

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted">Indent</span>
          <Select
            ariaLabel="HTML indentation"
            value={indent}
            onValueChange={(value) => setIndent(value as IndentValue)}
            options={INDENT_OPTIONS}
            className="w-[116px]"
          />
        </div>

        <span className="inline-flex items-center gap-2 text-xs text-muted">
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              isEmpty ? "bg-border-strong" : result.error ? "bg-danger" : "bg-success",
            )}
            aria-hidden="true"
          />
          {isEmpty
            ? "Waiting for input"
            : result.error
              ? "Fix the HTML to continue"
              : "Formats as you type"}
        </span>
      </div>

      {result.error && (
        <div className="alert alert-error mb-4" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Could not format this HTML</p>
            <p className="mt-0.5 break-words">{result.error}</p>
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel panel-focus flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <Code className="h-3.5 w-3.5" aria-hidden="true" />
              HTML
            </span>
            <div className="flex items-center gap-0.5">
              <Button variant="ghost" size="sm" onClick={loadSample} title="Load sample HTML">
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
            aria-label="HTML input"
            placeholder="<div><p>Paste your HTML here…</p></div>"
            className="code-area scroll-slim min-h-[320px] flex-1 lg:min-h-[470px]"
          />

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="font-medium">Raw markup</span>
            <span className="shrink-0 font-mono text-[11px] tabular-nums">
              {formatNumber(input.length)} chars · {lineCount} {lineCount === 1 ? "line" : "lines"}
            </span>
          </div>
        </div>

        <div className="panel flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <Code className="h-3.5 w-3.5" aria-hidden="true" />
              Formatted HTML
              <span className="rounded-md border border-border bg-surface px-1.5 py-0.5 text-[9.5px] tracking-[0.08em] text-muted">
                {indent === "tab" ? "TABS" : `${indent} SPACES`}
              </span>
            </span>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={download}
                disabled={!output}
                aria-label="Download formatted HTML"
                title="Download .html"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
              <CopyButton text={output} label="Copy HTML" copiedLabel="Copied" size="sm" />
            </div>
          </div>

          <textarea
            readOnly
            value={output}
            spellCheck={false}
            wrap="off"
            aria-label="Formatted HTML output"
            placeholder="Formatted HTML will appear here"
            className="code-area scroll-slim min-h-[320px] flex-1 lg:min-h-[470px]"
          />

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="font-medium">
              {isEmpty ? "Waiting for input" : result.error ? "Formatting failed" : "Ready to copy"}
            </span>
            <span className="shrink-0 font-mono text-[11px] tabular-nums">
              {output
                ? `${formatBytes(byteLength(output))} · ${outputLineCount} ${outputLineCount === 1 ? "line" : "lines"}`
                : "No output"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
