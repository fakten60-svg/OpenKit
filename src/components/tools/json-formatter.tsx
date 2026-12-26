"use client";

import { useMemo, useRef, useState } from "react";
import { AlertCircle, Braces, Download, RotateCcw, Trash2 } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { JsonToolError, formatJson, type JsonIndent } from "@/lib/tool-logic/json";
import { byteLength, cn, downloadTextFile, formatBytes, formatNumber } from "@/lib/utils";

const SAMPLE_JSON =
  '{"project":"DevKit","version":"1.0.0","private":true,"tools":[{"name":"JSON Formatter","category":"data","local":true},{"name":"Hash Generator","category":"encode","local":true}],"limits":{"signup":null,"maxUploadBytes":0},"tags":["free","fast","open-source"]}';

const INDENT_OPTIONS = [
  { value: "2", label: "2 spaces" },
  { value: "4", label: "4 spaces" },
  { value: "tab", label: "Tabs" },
];

type IndentValue = "2" | "4" | "tab";
type OutputMode = "pretty" | "minified";

interface FormatError {
  message: string;
  line?: number;
  column?: number;
}

export default function JsonFormatter() {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [indent, setIndent] = useState<IndentValue>("2");
  const [sortKeys, setSortKeys] = useState(false);
  const [mode, setMode] = useState<OutputMode>("pretty");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const isEmpty = input.trim() === "";

  const result = useMemo(() => {
    if (isEmpty) {
      return { output: "", error: null as FormatError | null };
    }

    try {
      const indentValue: JsonIndent =
        mode === "minified" ? 0 : indent === "tab" ? "tab" : indent === "4" ? 4 : 2;
      return {
        output: formatJson(input, { indent: indentValue, sortKeys }),
        error: null as FormatError | null,
      };
    } catch (error) {
      if (error instanceof JsonToolError) {
        return {
          output: "",
          error: { message: error.message, line: error.line, column: error.column } as FormatError,
        };
      }
      return { output: "", error: { message: "Could not format this JSON." } as FormatError };
    }
  }, [indent, input, isEmpty, mode, sortKeys]);

  const isValid = !isEmpty && !result.error;
  const output = result.output;
  const lineCount = input === "" ? 0 : input.split(/\r\n|\r|\n/).length;
  const outputLineCount = output ? output.split(/\r\n|\r|\n/).length : 0;

  const loadSample = () => {
    setInput(SAMPLE_JSON);
    setIndent("2");
    setSortKeys(false);
    setMode("pretty");
  };

  const clear = () => {
    setInput("");
    inputRef.current?.focus();
  };

  const download = () => {
    if (!output) return;
    downloadTextFile("devkit-formatted.json", output, "application/json;charset=utf-8");
  };

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted">Indent</span>
            <Select
              ariaLabel="JSON indentation"
              value={indent}
              disabled={mode === "minified"}
              onValueChange={(value) => setIndent(value as IndentValue)}
              options={INDENT_OPTIONS}
              className="w-[116px]"
            />
          </div>
          <Switch checked={sortKeys} onChange={setSortKeys} label="Sort keys" />
        </div>

        <Segmented
          ariaLabel="Output style"
          value={mode}
          onChange={setMode}
          options={[
            { value: "pretty", label: "Pretty" },
            { value: "minified", label: "Minified" },
          ]}
        />
      </div>

      {result.error && (
        <div className="alert alert-error mb-4" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">This JSON is not valid</p>
            <p className="mt-0.5 break-words">
              {result.error.message}
              {typeof result.error.line === "number" && (
                <>
                  {" "}
                  <span className="font-mono text-[11.5px]">
                    (line {result.error.line}
                    {typeof result.error.column === "number" ? `, column ${result.error.column}` : ""})
                  </span>
                </>
              )}
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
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
            aria-label="JSON input"
            placeholder='Paste JSON here, for example {"hello": "world"}'
            className="code-area scroll-slim min-h-[300px] flex-1 lg:min-h-[460px]"
          />

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  isEmpty ? "bg-border-strong" : isValid ? "bg-success" : "bg-danger",
                )}
                aria-hidden="true"
              />
              {isEmpty ? "Waiting for input" : isValid ? "Valid JSON" : "Invalid JSON"}
            </span>
            <span className="font-mono text-[11px] tabular-nums">
              {formatNumber(input.length)} chars · {lineCount} {lineCount === 1 ? "line" : "lines"}
            </span>
          </div>
        </div>

        <div className="panel flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <Braces className="h-3.5 w-3.5" aria-hidden="true" />
              Output
              <span className="rounded-md border border-border bg-surface px-1.5 py-0.5 text-[9.5px] tracking-[0.08em] text-muted">
                {mode === "minified" ? "MIN" : "PRETTY"}
              </span>
            </span>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={download}
                disabled={!output}
                aria-label="Download formatted JSON"
                title="Download .json"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
              <CopyButton text={output} label="Copy JSON" copiedLabel="Copied" size="sm" />
            </div>
          </div>

          <textarea
            readOnly
            value={output}
            spellCheck={false}
            wrap="off"
            aria-label="Formatted JSON output"
            placeholder="Formatted JSON will appear here"
            className="code-area scroll-slim min-h-[300px] flex-1 lg:min-h-[460px]"
          />

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="font-medium">
              {mode === "minified"
                ? "Compact output"
                : `${indent === "tab" ? "Tab" : `${indent}-space`} indentation`}
              {sortKeys ? " · keys sorted" : ""}
            </span>
            <span className="font-mono text-[11px] tabular-nums">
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
