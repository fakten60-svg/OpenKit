"use client";

import { useMemo, useRef, useState } from "react";
import { AlertCircle, ArrowLeftRight, Link as LinkIcon, RotateCcw, Trash2 } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { UrlToolError, decodeUrl, encodeUrl, type UrlScope } from "@/lib/tool-logic/url";
import { byteLength, cn, formatBytes, formatNumber } from "@/lib/utils";

type ConversionMode = "encode" | "decode";

const COMPONENT_SAMPLE = "hello world & café 🚀";
const FULL_URL_SAMPLE = "https://example.com/search?q=hello world&lang=en#top";

export default function UrlEncoderDecoder() {
  const [input, setInput] = useState(COMPONENT_SAMPLE);
  const [mode, setMode] = useState<ConversionMode>("encode");
  const [scope, setScope] = useState<UrlScope>("component");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const result = useMemo(() => {
    if (input === "") {
      return { output: "", error: null as string | null };
    }

    try {
      const output = mode === "encode" ? encodeUrl(input, scope) : decodeUrl(input, scope);
      return { output, error: null as string | null };
    } catch (error) {
      return {
        output: "",
        error: error instanceof UrlToolError ? error.message : "Could not convert this input.",
      };
    }
  }, [input, mode, scope]);

  const output = result.output;
  const isEmpty = input === "";

  const clear = () => {
    setInput("");
    inputRef.current?.focus();
  };

  const loadSample = () => {
    setInput(scope === "component" ? COMPONENT_SAMPLE : FULL_URL_SAMPLE);
  };

  const handleSwap = () => {
    if (!output) return;
    setInput(output);
    setMode((current) => (current === "encode" ? "decode" : "encode"));
  };

  const inputLabel = mode === "encode" ? "Text or URL" : "Encoded input";
  const outputLabel = mode === "encode" ? "Encoded result" : "Decoded result";

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3 shadow-[var(--shadow-card)] sm:px-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <Segmented
            ariaLabel="Conversion direction"
            value={mode}
            onChange={setMode}
            options={[
              { value: "encode", label: "Encode" },
              { value: "decode", label: "Decode" },
            ]}
          />
          <Segmented
            ariaLabel="Encoding scope"
            value={scope}
            onChange={setScope}
            options={[
              {
                value: "component",
                label: "Component",
                title: "For query values and path segments",
              },
              { value: "full", label: "Full URL", title: "Keeps reserved URL characters" },
            ]}
          />
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={handleSwap}
          disabled={!output}
          title="Use the result as input and switch direction"
          className="self-start lg:self-auto"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
          Swap
        </Button>
      </div>

      {result.error && (
        <div className="alert alert-error mb-4" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">
              {mode === "encode" ? "Could not encode this text" : "Could not decode this input"}
            </p>
            <p className="mt-0.5 break-words">{result.error}</p>
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel panel-focus flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <LinkIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {inputLabel}
            </span>
            <div className="flex items-center gap-0.5">
              <Button variant="ghost" size="sm" onClick={loadSample} title="Load a sample">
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
            aria-label={mode === "encode" ? "Text or URL to encode" : "Encoded URL or component to decode"}
            placeholder={
              mode === "encode"
                ? "Type or paste text, a URL, or a query value…"
                : "Paste percent-encoded text such as hello%20world…"
            }
            className="code-area scroll-slim min-h-[280px] flex-1 text-[13.5px] [overflow-wrap:anywhere] lg:min-h-[380px]"
          />

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  isEmpty ? "bg-border-strong" : result.error ? "bg-danger" : "bg-success",
                )}
                aria-hidden="true"
              />
              {mode === "encode"
                ? scope === "component"
                  ? "Component mode"
                  : "Full URL mode"
                : "Accepts %XX percent-encoding"}
            </span>
            <span className="shrink-0 font-mono text-[11px] tabular-nums">
              {formatNumber(input.length)} chars
            </span>
          </div>
        </div>

        <div className="panel flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <LinkIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {outputLabel}
              <span className="rounded-md border border-border bg-surface px-1.5 py-0.5 text-[9.5px] tracking-[0.08em] text-muted">
                {scope === "component" ? "COMPONENT" : "FULL URL"}
              </span>
            </span>
            <CopyButton text={output} label="Copy result" copiedLabel="Copied" size="sm" />
          </div>

          <textarea
            readOnly
            value={output}
            spellCheck={false}
            aria-label="Conversion result"
            placeholder={result.error ? "Fix the input to see a result" : "Result appears here"}
            className="code-area scroll-slim min-h-[280px] flex-1 text-[13.5px] [overflow-wrap:anywhere] lg:min-h-[380px]"
          />

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="truncate font-medium">
              {isEmpty
                ? "Waiting for input"
                : result.error
                  ? "Conversion failed"
                  : mode === "encode"
                    ? scope === "component"
                      ? "Reserved characters are encoded"
                      : "URL structure is kept"
                    : "Decoded text"}
            </span>
            <span className="shrink-0 font-mono text-[11px] tabular-nums">
              {output
                ? `${formatNumber(output.length)} chars · ${formatBytes(byteLength(output))}`
                : "No output"}
            </span>
          </div>
        </div>
      </div>

      <p className="mt-3 text-center font-mono text-[11px] leading-relaxed text-muted/80">
        {scope === "component"
          ? "Component mode encodes characters such as &, =, ?, and /. Use it for query values and path segments."
          : "Full URL mode keeps reserved characters such as :, /, ?, &, and # so complete links stay clickable."}
      </p>
    </div>
  );
}
