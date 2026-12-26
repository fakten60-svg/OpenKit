"use client";

import { useMemo, useRef, useState } from "react";
import { AlertCircle, ArrowLeftRight, Binary, Trash2 } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { Switch } from "@/components/ui/switch";
import { Base64Error, decodeBase64, encodeBase64 } from "@/lib/tool-logic/base64";
import { byteLength, cn, formatBytes, formatNumber } from "@/lib/utils";

type ConversionMode = "encode" | "decode";

const SAMPLE_TEXT = "Hello, DevKit! 👋";

export default function Base64EncoderDecoder() {
  const [input, setInput] = useState(SAMPLE_TEXT);
  const [mode, setMode] = useState<ConversionMode>("encode");
  const [urlSafe, setUrlSafe] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const result = useMemo(() => {
    if (input === "") {
      return { output: "", error: null as string | null };
    }

    try {
      const output =
        mode === "encode"
          ? encodeBase64(input, urlSafe)
          : decodeBase64(input, urlSafe);
      return { output, error: null as string | null };
    } catch (error) {
      return {
        output: "",
        error: error instanceof Base64Error ? error.message : "Could not convert this input.",
      };
    }
  }, [input, mode, urlSafe]);

  const output = result.output;
  const isEmpty = input === "";

  const handleModeChange = (nextMode: ConversionMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
  };

  const handleSwap = () => {
    if (!output) return;
    setInput(output);
    setMode((current) => (current === "encode" ? "decode" : "encode"));
  };

  const clear = () => {
    setInput("");
    inputRef.current?.focus();
  };

  const inputLabel = mode === "encode" ? "Plain text" : "Base64";
  const outputLabel = mode === "encode" ? "Base64" : "Plain text";

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <Segmented
            ariaLabel="Conversion direction"
            value={mode}
            onChange={handleModeChange}
            options={[
              { value: "encode", label: "Encode" },
              { value: "decode", label: "Decode" },
            ]}
          />
          <Switch
            checked={urlSafe}
            onChange={setUrlSafe}
            label="URL-safe"
            disabled={mode === "decode"}
          />
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={handleSwap}
          disabled={!output}
          title="Use the result as input and switch direction"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
          Swap
        </Button>
      </div>

      {result.error && (
        <div className="alert alert-error mb-4" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Could not decode this Base64</p>
            <p className="mt-0.5 break-words">{result.error}</p>
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel panel-focus flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <Binary className="h-3.5 w-3.5" aria-hidden="true" />
              {inputLabel}
            </span>
            <Button variant="ghost" size="sm" onClick={clear} disabled={!input} title="Clear input">
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Clear</span>
            </Button>
          </div>

          <textarea
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            aria-label={mode === "encode" ? "Text to encode" : "Base64 to decode"}
            placeholder={
              mode === "encode" ? "Type or paste text to encode…" : "Paste Base64 to decode…"
            }
            className="code-area scroll-slim min-h-[280px] flex-1 lg:min-h-[380px]"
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
              {mode === "encode" ? "UTF-8 text" : "Accepts standard and URL-safe Base64"}
            </span>
            <span className="shrink-0 font-mono text-[11px] tabular-nums">
              {formatNumber(input.length)} chars
            </span>
          </div>
        </div>

        <div className="panel flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <Binary className="h-3.5 w-3.5" aria-hidden="true" />
              {outputLabel}
              {mode === "encode" && (
                <span className="rounded-md border border-border bg-surface px-1.5 py-0.5 text-[9.5px] tracking-[0.08em] text-muted">
                  {urlSafe ? "URL-SAFE" : "STANDARD"}
                </span>
              )}
            </span>
            <CopyButton text={output} label="Copy result" copiedLabel="Copied" size="sm" />
          </div>

          <textarea
            readOnly
            value={output}
            spellCheck={false}
            aria-label="Conversion result"
            placeholder={result.error ? "Fix the input to see a result" : "Result appears here"}
            className="code-area scroll-slim min-h-[280px] flex-1 lg:min-h-[380px]"
          />

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="font-medium">
              {isEmpty
                ? "Waiting for input"
                : result.error
                  ? "Conversion failed"
                  : mode === "encode"
                    ? urlSafe ? "URL-safe Base64" : "Standard Base64"
                    : "Decoded UTF-8 text"}
            </span>
            <span className="shrink-0 font-mono text-[11px] tabular-nums">
              {output
                ? `${formatNumber(output.length)} chars · ${formatBytes(byteLength(output))}`
                : "No output"}
            </span>
          </div>
        </div>
      </div>

      <p className="mt-3 text-center font-mono text-[11px] text-muted/80">
        {mode === "encode"
          ? urlSafe
            ? "URL-safe Base64 replaces + with - and / with _, and drops padding."
            : "Standard Base64 uses + and / and keeps = padding."
          : "Line breaks and spaces in Base64 input are ignored."}
      </p>
    </div>
  );
}
