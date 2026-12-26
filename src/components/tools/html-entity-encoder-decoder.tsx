"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowLeftRight, CodeXml, RotateCcw, Trash2 } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import {
  HTML_ENTITY_ENCODE_MODES,
  decodeHtmlEntities,
  encodeHtmlEntities,
  type HtmlEntityEncodeMode,
} from "@/lib/tool-logic/html-entities";
import { byteLength, cn, formatBytes, formatNumber } from "@/lib/utils";

type ConversionMode = "encode" | "decode";

const SAMPLE_TEXT = `<p class="note">Tom & Jerry's café — 100% fresh 🚀</p>`;

const MODE_NOTES: Record<HtmlEntityEncodeMode, string> = {
  basic: "Basic mode escapes only & < > \" and '. Other characters stay as written.",
  named:
    "Named mode uses common named entities such as &copy; and &mdash;. Other non-ASCII characters become decimal references.",
  numeric:
    "Numeric mode turns special HTML characters and all non-ASCII characters into decimal references such as &#233;.",
};

export default function HtmlEntityEncoderDecoder() {
  const [input, setInput] = useState(SAMPLE_TEXT);
  const [mode, setMode] = useState<ConversionMode>("encode");
  const [encodeMode, setEncodeMode] = useState<HtmlEntityEncodeMode>("basic");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const output = useMemo(
    () =>
      mode === "encode" ? encodeHtmlEntities(input, encodeMode) : decodeHtmlEntities(input),
    [encodeMode, input, mode],
  );

  const isEmpty = input === "";

  const clear = () => {
    setInput("");
    inputRef.current?.focus();
  };

  const loadSample = () => setInput(SAMPLE_TEXT);

  const swap = () => {
    if (!output) return;
    setInput(output);
    setMode((current) => (current === "encode" ? "decode" : "encode"));
  };

  const inputLabel = mode === "encode" ? "Plain text or HTML" : "Text with entities";
  const outputLabel = mode === "encode" ? "Encoded entities" : "Decoded text";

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
          {mode === "encode" && (
            <Segmented
              ariaLabel="Encoding style"
              value={encodeMode}
              onChange={setEncodeMode}
              options={HTML_ENTITY_ENCODE_MODES.map((option) => ({
                value: option.id,
                label: option.label,
                title: option.title,
              }))}
            />
          )}
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={swap}
          disabled={!output}
          title="Use the result as input and switch direction"
          className="self-start lg:self-auto"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
          Swap
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel panel-focus flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <CodeXml className="h-3.5 w-3.5" aria-hidden="true" />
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
            aria-label={mode === "encode" ? "Text or HTML to encode" : "Text with HTML entities to decode"}
            placeholder={
              mode === "encode"
                ? "Type or paste HTML or text with special characters…"
                : "Paste text with entities such as &lt;p&gt; or &#169;…"
            }
            className="code-area scroll-slim min-h-[260px] flex-1 text-[13.5px] [overflow-wrap:anywhere] lg:min-h-[360px]"
          />

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  isEmpty ? "bg-border-strong" : "bg-success",
                )}
                aria-hidden="true"
              />
              {mode === "encode" ? `${encodeMode} encoding` : "Named and numeric entities"}
            </span>
            <span className="shrink-0 font-mono text-[11px] tabular-nums">
              {formatNumber(input.length)} chars
            </span>
          </div>
        </div>

        <div className="panel flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <CodeXml className="h-3.5 w-3.5" aria-hidden="true" />
              {outputLabel}
            </span>
            <CopyButton text={output} label="Copy result" copiedLabel="Copied" size="sm" />
          </div>

          <textarea
            readOnly
            value={output}
            spellCheck={false}
            aria-label="Conversion result"
            placeholder={isEmpty ? "Result appears here" : ""}
            className="code-area scroll-slim min-h-[260px] flex-1 text-[13.5px] [overflow-wrap:anywhere] lg:min-h-[360px]"
          />

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="font-medium">
              {isEmpty
                ? "Waiting for input"
                : mode === "encode"
                  ? "Special characters are escaped"
                  : "Entities are converted back to characters"}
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
        {mode === "encode"
          ? MODE_NOTES[encodeMode]
          : "Decoding accepts decimal codes, hex codes, and common named entities. Unknown names stay unchanged; invalid numeric codes become \uFFFD."}
      </p>
    </div>
  );
}
