"use client";

import { useMemo, useRef, useState } from "react";
import { AlertCircle, Download, Paintbrush, RotateCcw, Trash2 } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { CssToolError, minifyCss } from "@/lib/tool-logic/css";
import { byteLength, cn, downloadTextFile, formatBytes, formatNumber, formatPercent } from "@/lib/utils";

const SAMPLE_CSS = `/* DevKit sample card */
:root {
  --brand: #127a55;
  --surface: #ffffff;
}

.card {
  display: flex;
  gap: 16px;
  padding: 24px 24px 24px 24px;
  margin: 0px 0px 0px 0px;
  color: var(--brand);
  background: var(--surface);
  border-radius: 12px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}

.card:hover {
  transform: translateY(-2px);
}

@media (max-width: 640px) {
  .card {
    flex-direction: column;
    padding: 16px;
  }
}
`;

export default function CssMinifier() {
  const [input, setInput] = useState(SAMPLE_CSS);
  const [restructure, setRestructure] = useState(true);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const isEmpty = input.trim() === "";

  const result = useMemo(() => {
    if (isEmpty) {
      return { data: null, error: null as string | null };
    }

    try {
      return { data: minifyCss(input, { restructure }), error: null as string | null };
    } catch (error) {
      return {
        data: null,
        error: error instanceof CssToolError ? error.message : "Could not minify this CSS.",
      };
    }
  }, [input, isEmpty, restructure]);

  const data = result.data;
  const output = data?.code ?? "";
  const savings = data ? Math.round(data.savingsPercent) : 0;
  const lineCount = input === "" ? 0 : input.split(/\r\n|\r|\n/).length;

  const loadSample = () => {
    setInput(SAMPLE_CSS);
    setRestructure(true);
  };

  const clear = () => {
    setInput("");
    inputRef.current?.focus();
  };

  const download = () => {
    if (!output) return;
    downloadTextFile("devkit-styles.min.css", output, "text/css;charset=utf-8");
  };

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <Switch checked={restructure} onChange={setRestructure} label="Optimize rules" />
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
              ? "Fix the CSS to continue"
              : "Minifies as you type · merges safe duplicate rules"}
        </span>
      </div>

      {result.error && (
        <div className="alert alert-error mb-4" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Could not minify this CSS</p>
            <p className="mt-0.5 break-words">{result.error}</p>
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel panel-focus flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <Paintbrush className="h-3.5 w-3.5" aria-hidden="true" />
              CSS
            </span>
            <div className="flex items-center gap-0.5">
              <Button variant="ghost" size="sm" onClick={loadSample} title="Load sample CSS">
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
            aria-label="CSS input"
            placeholder=".card { color: red; padding: 0px; }"
            className="code-area scroll-slim min-h-[330px] flex-1 lg:min-h-[460px]"
          />

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="font-medium">Raw CSS</span>
            <span className="shrink-0 font-mono text-[11px] tabular-nums">
              {formatNumber(input.length)} chars · {lineCount} {lineCount === 1 ? "line" : "lines"}
            </span>
          </div>
        </div>

        <div className="panel flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <Paintbrush className="h-3.5 w-3.5" aria-hidden="true" />
              Minified CSS
              <span
                className={cn(
                  "rounded-md border px-1.5 py-0.5 text-[9.5px] tracking-[0.06em]",
                  data && savings > 0
                    ? "border-success-border bg-success-soft text-success"
                    : "border-border bg-surface text-muted",
                )}
              >
                {data ? (savings > 0 ? `−${savings}%` : "MINIFIED") : "MINIFIED"}
              </span>
            </span>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={download}
                disabled={!output}
                aria-label="Download minified CSS"
                title="Download .min.css"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
              <CopyButton text={output} label="Copy CSS" copiedLabel="Copied" size="sm" />
            </div>
          </div>

          <textarea
            readOnly
            value={output}
            spellCheck={false}
            wrap="off"
            aria-label="Minified CSS output"
            placeholder={result.error ? "Fix the CSS to see the result" : "Minified CSS will appear here"}
            className="code-area scroll-slim min-h-[330px] flex-1 lg:min-h-[460px]"
          />

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="truncate font-medium">
              {data
                ? `Saved ${formatPercent(data.savingsPercent)} · ${formatBytes(data.bytesBefore)} → ${formatBytes(data.bytesAfter)}`
                : isEmpty
                  ? "Waiting for input"
                  : result.error
                    ? "Minification failed"
                    : ""}
            </span>
            <span className="shrink-0 font-mono text-[11px] tabular-nums">
              {output ? `${formatNumber(byteLength(output))} bytes` : "No output"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
