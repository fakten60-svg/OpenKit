"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { JsonToolError, formatJson } from "@/lib/tool-logic/json";

const SAMPLE_JSON =
  '{"project":"DevKit","tools":20,"signup":null,"libraries":["next.js","react"]}';

interface DemoResult {
  output: string;
  error: string | null;
}

function formatDemo(input: string): DemoResult {
  if (input.trim() === "") {
    return { output: "", error: null };
  }

  try {
    return { output: formatJson(input, { indent: 2 }), error: null };
  } catch (error) {
    if (error instanceof JsonToolError) {
      const location = error.line ? ` (line ${error.line}, column ${error.column ?? 1})` : "";
      return { output: "", error: `${error.message}${location}` };
    }
    return { output: "", error: "Could not format this JSON." };
  }
}

export function QuickJson() {
  const inputId = useId();
  const [input, setInput] = useState(SAMPLE_JSON);
  const result = useMemo(() => formatDemo(input), [input]);

  const status = result.error
    ? "Invalid JSON"
    : result.output
      ? "Formatted in your browser"
      : "Waiting for JSON";

  return (
    <div className="panel panel-focus min-w-0">
      <div className="panel-head">
        <label htmlFor={inputId} className="panel-label">
          Try the JSON Formatter
        </label>
        <Link
          href="/tools/json-formatter"
          className="inline-flex items-center gap-1 rounded-sm text-xs font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          Open full tool
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid sm:grid-cols-2">
        <textarea
          id={inputId}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          className="h-48 w-full resize-none border-b border-border bg-transparent p-4 font-mono text-[12.5px] leading-[1.7] text-foreground outline-none sm:h-60 sm:border-b-0 sm:border-r"
        />
        <pre
          id="quick-json-output"
          aria-label="Formatted JSON output"
          aria-live="polite"
          className={`scroll-slim m-0 h-48 overflow-auto whitespace-pre bg-surface-2/50 p-4 font-mono text-[12.5px] leading-[1.7] sm:h-60 ${
            result.error ? "text-danger" : "text-foreground"
          }`}
        >
          {result.error ?? (result.output || " ")}
        </pre>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2 font-mono text-[11px] text-muted">
        <span>{status}</span>
        <span>Nothing is uploaded</span>
      </div>
    </div>
  );
}
