"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight,
  Download,
  QrCode,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import {
  DEFAULT_QR_OPTIONS,
  QR_ERROR_LEVELS,
  QR_LIMITS,
  QrToolError,
  generateQrDataUrl,
  type QrErrorCorrectionLevel,
} from "@/lib/tool-logic/qr";
import { byteLength, cn, formatBytes, formatNumber } from "@/lib/utils";

const SAMPLE_CONTENT = "https://github.com/fakten60-svg/OpenKit";

export default function QrCodeGenerator() {
  const [text, setText] = useState(SAMPLE_CONTENT);
  const [size, setSize] = useState(DEFAULT_QR_OPTIONS.size);
  const [margin, setMargin] = useState(DEFAULT_QR_OPTIONS.margin);
  const [level, setLevel] = useState<QrErrorCorrectionLevel>(DEFAULT_QR_OPTIONS.errorCorrectionLevel);
  const [dark, setDark] = useState(DEFAULT_QR_OPTIONS.dark);
  const [light, setLight] = useState(DEFAULT_QR_OPTIONS.light);
  const [result, setResult] = useState<{
    key: string;
    dataUrl: string;
    error: string | null;
  } | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const requestKey = `${size}|${margin}|${level}|${dark}|${light}|${text}`;

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const url = await generateQrDataUrl(text, {
          size,
          margin,
          errorCorrectionLevel: level,
          dark,
          light,
        });
        if (!cancelled) setResult({ key: requestKey, dataUrl: url, error: null });
      } catch (generationError) {
        if (!cancelled) {
          setResult({
            key: requestKey,
            dataUrl: "",
            error:
              generationError instanceof QrToolError
                ? generationError.message
                : "Could not generate a QR code from this content.",
          });
        }
      }
    }, 90);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [dark, level, light, margin, requestKey, size, text]);

  const loading = result?.key !== requestKey;
  const dataUrl = result?.key === requestKey ? result.dataUrl : "";
  const error = result?.key === requestKey ? result.error : null;

  const levelInfo = useMemo(
    () => QR_ERROR_LEVELS.find((item) => item.id === level),
    [level],
  );

  const isEmpty = text.trim() === "";
  const statusText = error
    ? "Needs attention"
    : isEmpty
      ? "Waiting for content"
      : loading && !dataUrl
        ? "Generating QR code"
        : "QR code ready";

  const clear = () => {
    setText("");
    inputRef.current?.focus();
  };

  const resetStyle = () => {
    setSize(DEFAULT_QR_OPTIONS.size);
    setMargin(DEFAULT_QR_OPTIONS.margin);
    setLevel(DEFAULT_QR_OPTIONS.errorCorrectionLevel);
    setDark(DEFAULT_QR_OPTIONS.dark);
    setLight(DEFAULT_QR_OPTIONS.light);
  };

  const swapColors = () => {
    setDark(light);
    setLight(dark);
  };

  const download = () => {
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = "devkit-qr-code.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_0.9fr]">
      <div className="flex flex-col gap-4">
        <div className="panel panel-focus">
          <div className="panel-head">
            <span className="panel-label">
              <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
              Content
            </span>
            <Button variant="ghost" size="sm" onClick={clear} disabled={!text} title="Clear content">
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Clear</span>
            </Button>
          </div>

          <textarea
            ref={inputRef}
            value={text}
            onChange={(event) => setText(event.target.value)}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            aria-label="QR code content"
            placeholder="Enter a URL, message, or any text…"
            className="code-area scroll-slim min-h-[160px] resize-none text-[13.5px]"
          />

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  error ? "bg-danger" : isEmpty ? "bg-border-strong" : "bg-success",
                )}
                aria-hidden="true"
              />
              {statusText}
            </span>
            <span className="shrink-0 font-mono text-[11px] tabular-nums">
              {formatNumber(text.length)} chars · {formatBytes(byteLength(text))}
            </span>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <span className="panel-label">
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Style &amp; size
            </span>
            <Button variant="ghost" size="sm" onClick={resetStyle} title="Reset style options">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Reset</span>
            </Button>
          </div>

          <div className="grid gap-x-6 gap-y-5 p-4 sm:grid-cols-2 sm:p-5">
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="qr-size" className="text-xs font-medium text-foreground">
                  Size
                </label>
                <span className="font-mono text-[11px] tabular-nums text-muted">{size} px</span>
              </div>
              <input
                id="qr-size"
                type="range"
                min={QR_LIMITS.minSize}
                max={QR_LIMITS.maxSize}
                step={8}
                value={size}
                onChange={(event) => setSize(Number(event.target.value))}
                className="mt-3 w-full cursor-pointer accent-[var(--accent)]"
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] text-muted/70">
                <span>{QR_LIMITS.minSize} px</span>
                <span>{QR_LIMITS.maxSize} px</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-foreground">Error correction</span>
                <span className="text-[11px] text-muted">{levelInfo?.recovery}</span>
              </div>
              <Segmented
                ariaLabel="Error correction level"
                className="mt-2.5"
                size="sm"
                value={level}
                onChange={setLevel}
                options={QR_ERROR_LEVELS.map((item) => ({
                  value: item.id,
                  label: item.id,
                  title: item.label,
                }))}
              />
              <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
                Higher recovery survives more damage but holds less data.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="qr-margin" className="text-xs font-medium text-foreground">
                  Quiet zone
                </label>
                <span className="font-mono text-[11px] tabular-nums text-muted">
                  {margin} {margin === 1 ? "module" : "modules"}
                </span>
              </div>
              <input
                id="qr-margin"
                type="range"
                min={QR_LIMITS.minMargin}
                max={QR_LIMITS.maxMargin}
                step={1}
                value={margin}
                onChange={(event) => setMargin(Number(event.target.value))}
                className="mt-3 w-full cursor-pointer accent-[var(--accent)]"
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] text-muted/70">
                <span>{QR_LIMITS.minMargin}</span>
                <span>{QR_LIMITS.maxMargin}</span>
              </div>
              <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
                White space around the code helps scanners read it.
              </p>
            </div>

            <div className="border-t border-border pt-5 sm:col-span-2">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-foreground">Colors</span>
                <button
                  type="button"
                  onClick={swapColors}
                  className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[11.5px] font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
                >
                  <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
                  Swap
                </button>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="qr-dark" className="block text-[11px] text-muted">
                    Foreground
                  </label>
                  <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-border bg-surface p-1.5">
                    <input
                      id="qr-dark"
                      type="color"
                      value={dark}
                      onChange={(event) => setDark(event.target.value)}
                      className="h-7 w-9 cursor-pointer rounded-md border-0 bg-transparent p-0"
                    />
                    <span className="font-mono text-[11.5px] uppercase text-foreground">{dark}</span>
                  </div>
                </div>
                <div>
                  <label htmlFor="qr-light" className="block text-[11px] text-muted">
                    Background
                  </label>
                  <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-border bg-surface p-1.5">
                    <input
                      id="qr-light"
                      type="color"
                      value={light}
                      onChange={(event) => setLight(event.target.value)}
                      className="h-7 w-9 cursor-pointer rounded-md border-0 bg-transparent p-0"
                    />
                    <span className="font-mono text-[11.5px] uppercase text-foreground">{light}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="panel flex flex-col lg:sticky lg:top-24 lg:self-start">
        <div className="panel-head">
          <span className="panel-label">
            <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
            Preview
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={download}
            disabled={!dataUrl || loading}
            title="Download QR code as PNG"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download PNG
          </Button>
        </div>

        <div className="flex flex-1 flex-col p-4 sm:p-6">
          <div className="relative flex min-h-[300px] flex-1 items-center justify-center overflow-hidden rounded-2xl border border-border bg-surface-2/50 p-5 sm:p-7">
            {dataUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={dataUrl}
                  alt={`QR code for ${text.trim().slice(0, 60) || "the entered content"}`}
                  width={size}
                  height={size}
                  className={cn(
                    "h-auto w-full max-w-[300px] rounded-xl shadow-[0_18px_40px_-22px_rgba(0,0,0,0.45)] transition-opacity duration-200",
                    loading && "opacity-45",
                  )}
                />
                {loading && (
                  <div className="absolute inset-0 grid place-items-center">
                    <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted shadow-sm">
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-accent border-t-transparent" />
                      Updating…
                    </span>
                  </div>
                )}
              </>
            ) : loading ? (
              <div className="flex flex-col items-center gap-3 text-center text-muted" role="status">
                <span className="h-7 w-7 animate-spin rounded-full border-2 border-accent border-t-transparent" />
                <p className="text-xs font-medium">Generating QR code…</p>
              </div>
            ) : (
              <div className="flex max-w-xs flex-col items-center text-center" role={error ? "alert" : "status"}>
                <span className="grid h-12 w-12 place-items-center rounded-2xl border border-border bg-surface text-muted">
                  <QrCode className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-4 text-sm font-semibold text-foreground">
                  {error ? "Cannot generate a QR code" : "No QR code yet"}
                </p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                  {error ?? "Enter some text or a URL to generate a code."}
                </p>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-[11.5px] text-muted">
            <span className="font-mono">
              {size} × {size} px · {level} error correction · {margin}-module margin
            </span>
            <span className="hidden sm:inline">PNG downloads at {size} px</span>
          </div>
        </div>
      </div>
    </div>
  );
}
