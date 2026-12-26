"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Download, FileCode, RotateCcw, Trash2, Zap } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  JsToolError,
  minifyJavaScript,
  type JsMinifyOptions,
  type JsMinifyResult,
} from "@/lib/tool-logic/javascript";
import { byteLength, cn, downloadTextFile, formatBytes, formatNumber, formatPercent } from "@/lib/utils";

const SAMPLE_JS = `// Calculate a cart total with an optional discount
function calculateTotal(items, discountPercent = 0) {
  const subtotal = items.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);

  const discount = subtotal * (discountPercent / 100);
  return Number((subtotal - discount).toFixed(2));
}

const cart = [
  { name: "Mechanical keyboard", price: 129, quantity: 1 },
  { name: "USB-C cable", price: 19, quantity: 2 },
];

console.log("Total:", calculateTotal(cart, 10));
`;

const DEFAULT_OPTIONS: Required<JsMinifyOptions> = {
  compress: true,
  mangle: true,
  module: false,
};

function getErrorMessage(error: unknown): string {
  return error instanceof JsToolError
    ? error.message
    : "Could not minify this JavaScript. Check your code and try again.";
}

export default function JavascriptMinifier() {
  const [input, setInput] = useState(SAMPLE_JS);
  const [compress, setCompress] = useState(DEFAULT_OPTIONS.compress);
  const [mangle, setMangle] = useState(DEFAULT_OPTIONS.mangle);
  const [moduleMode, setModuleMode] = useState(DEFAULT_OPTIONS.module);
  const [result, setResult] = useState<JsMinifyResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [stale, setStale] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const runIdRef = useRef(0);

  const runMinify = async (source: string, options: Required<JsMinifyOptions>) => {
    const runId = ++runIdRef.current;
    setLoading(true);
    setError(null);

    try {
      const nextResult = await minifyJavaScript(source, options);
      if (runId !== runIdRef.current) return;
      setResult(nextResult);
      setStale(false);
    } catch (minifyError) {
      if (runId !== runIdRef.current) return;
      setResult(null);
      setError(getErrorMessage(minifyError));
      setStale(false);
    } finally {
      if (runId === runIdRef.current) setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const runId = ++runIdRef.current;

    minifyJavaScript(SAMPLE_JS, DEFAULT_OPTIONS)
      .then((initialResult) => {
        if (cancelled || runId !== runIdRef.current) return;
        setResult(initialResult);
        setLoading(false);
      })
      .catch((initialError) => {
        if (cancelled || runId !== runIdRef.current) return;
        setError(getErrorMessage(initialError));
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const isEmpty = input.trim() === "";
  const output = result?.code ?? "";
  const savings = result ? Math.round(result.savingsPercent) : 0;
  const lineCount = input === "" ? 0 : input.split(/\r\n|\r|\n/).length;
  const outputLineCount = output ? output.split(/\r\n|\r|\n/).length : 0;

  const statusText = error
    ? "Minification failed"
    : stale && result
      ? "Input changed · run Minify again"
      : loading
        ? "Minifying…"
        : isEmpty
          ? "Waiting for input"
          : result
            ? "Minified"
            : "Ready to minify";

  const handleInputChange = (value: string) => {
    setInput(value);
    if (result) setStale(true);
    if (error) setError(null);
  };

  const handleOptionChange = (key: "compress" | "mangle" | "module", value: boolean) => {
    if (key === "compress") setCompress(value);
    if (key === "mangle") setMangle(value);
    if (key === "module") setModuleMode(value);

    const nextOptions: Required<JsMinifyOptions> = {
      compress: key === "compress" ? value : compress,
      mangle: key === "mangle" ? value : mangle,
      module: key === "module" ? value : moduleMode,
    };

    if (result || error) {
      void runMinify(input, nextOptions);
    }
  };

  const handleMinify = () => {
    if (isEmpty) return;
    void runMinify(input, { compress, mangle, module: moduleMode });
  };

  const loadSample = () => {
    setInput(SAMPLE_JS);
    setCompress(true);
    setMangle(true);
    setModuleMode(false);
    setStale(true);
    setError(null);
    if (!result) {
      void runMinify(SAMPLE_JS, DEFAULT_OPTIONS);
    }
  };

  const clear = () => {
    setInput("");
    setError(null);
    setResult(null);
    setStale(false);
    inputRef.current?.focus();
  };

  const download = () => {
    if (!output) return;
    downloadTextFile("devkit-script.min.js", output, "text/javascript;charset=utf-8");
  };

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <Switch checked={compress} onChange={(value) => handleOptionChange("compress", value)} label="Compress" />
          <Switch checked={mangle} onChange={(value) => handleOptionChange("mangle", value)} label="Mangle names" />
          <Switch
            checked={moduleMode}
            onChange={(value) => handleOptionChange("module", value)}
            label="ES module"
          />
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={handleMinify}
          disabled={loading || isEmpty}
          className="h-9 self-start px-3.5 sm:self-auto"
        >
          {loading ? (
            <span
              className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-accent-foreground border-t-transparent"
              aria-hidden="true"
            />
          ) : (
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {loading ? "Minifying…" : "Minify"}
        </Button>
      </div>

      {error && (
        <div className="alert alert-error mb-4" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Could not minify this JavaScript</p>
            <p className="mt-0.5 break-words font-mono text-[12px]">{error}</p>
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel panel-focus flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <FileCode className="h-3.5 w-3.5" aria-hidden="true" />
              JavaScript
            </span>
            <div className="flex items-center gap-0.5">
              <Button variant="ghost" size="sm" onClick={loadSample} title="Load sample JavaScript">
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
            onChange={(event) => handleInputChange(event.target.value)}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            wrap="off"
            aria-label="JavaScript input"
            placeholder="// Paste modern JavaScript here…"
            className="code-area scroll-slim min-h-[330px] flex-1 lg:min-h-[470px]"
          />

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="inline-flex min-w-0 items-center gap-1.5 font-medium">
              <span
                className={cn(
                  "h-1.5 w-1.5 shrink-0 rounded-full",
                  error
                    ? "bg-danger"
                    : stale
                      ? "bg-warning"
                      : loading
                        ? "bg-border-strong"
                        : isEmpty
                          ? "bg-border-strong"
                          : "bg-success",
                )}
                aria-hidden="true"
              />
              <span className="truncate">{statusText}</span>
            </span>
            <span className="shrink-0 font-mono text-[11px] tabular-nums">
              {formatNumber(input.length)} chars · {lineCount} {lineCount === 1 ? "line" : "lines"}
            </span>
          </div>
        </div>

        <div className="panel flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <FileCode className="h-3.5 w-3.5" aria-hidden="true" />
              Minified JS
              <span
                className={cn(
                  "rounded-md border px-1.5 py-0.5 text-[9.5px] tracking-[0.06em]",
                  result && !stale && savings > 0
                    ? "border-success-border bg-success-soft text-success"
                    : "border-border bg-surface text-muted",
                )}
              >
                {result && !stale ? (savings > 0 ? `−${savings}%` : "MINIFIED") : stale ? "STALE" : "MINIFIED"}
              </span>
            </span>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={download}
                disabled={!output}
                aria-label="Download minified JavaScript"
                title="Download .min.js"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
              <CopyButton text={output} label="Copy JS" copiedLabel="Copied" size="sm" />
            </div>
          </div>

          <textarea
            readOnly
            value={output}
            spellCheck={false}
            wrap="off"
            aria-label="Minified JavaScript output"
            placeholder={
              loading
                ? "Minifying sample code…"
                : error
                  ? "Fix the error, then run Minify again"
                  : "Press Minify to compress your JavaScript"
            }
            className={cn(
              "code-area scroll-slim min-h-[330px] flex-1 lg:min-h-[470px]",
              stale && "opacity-60",
            )}
          />

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="truncate font-medium">
              {result
                ? `${stale ? "Previous run: " : ""}Saved ${formatPercent(result.savingsPercent)} · ${formatBytes(result.bytesBefore)} → ${formatBytes(result.bytesAfter)}`
                : loading
                  ? "Minifying…"
                  : error
                    ? "Minification failed"
                    : "No output yet"}
            </span>
            <span className="shrink-0 font-mono text-[11px] tabular-nums">
              {output
                ? `${formatBytes(byteLength(output))} · ${outputLineCount} ${outputLineCount === 1 ? "line" : "lines"}`
                : "No output"}
            </span>
          </div>
        </div>
      </div>

      <p className="mt-3 text-center font-mono text-[11px] text-muted/80">
        Powered by Terser. Compression and name mangling happen in your browser.
      </p>
    </div>
  );
}
