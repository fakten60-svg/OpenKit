"use client";

import { useMemo, useRef, useState } from "react";
import { AlertCircle, Copy, Palette, RotateCcw, Trash2 } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import {
  ColorToolError,
  contrastAgainst,
  formatColor,
  parseColor,
  rgbToHex,
  type ContrastResult,
} from "@/lib/tool-logic/color";
import { cn, formatNumber } from "@/lib/utils";

const SAMPLE_COLOR = "#127a55";
const FORMAT_LABELS = [
  { key: "hex", label: "HEX" },
  { key: "rgb", label: "RGB" },
  { key: "hsl", label: "HSL" },
  { key: "hsv", label: "HSV" },
] as const;

function ContrastCard({ result }: { result: ContrastResult }) {
  const isWhite = result.background === "white";
  const badges = [
    { label: "AA normal", pass: result.normalAA },
    { label: "AAA normal", pass: result.normalAAA },
    { label: "AA large", pass: result.largeAA },
    { label: "AAA large", pass: result.largeAAA },
  ];

  return (
    <div className="rounded-xl border border-border bg-surface-2/40 p-3.5">
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
          <span
            aria-hidden="true"
            className={cn(
              "grid h-5 w-5 place-items-center rounded-md border text-[10px] font-bold",
              isWhite
                ? "border-border bg-white text-black"
                : "border-border-strong bg-black text-white",
            )}
          >
            Aa
          </span>
          On {result.background}
        </span>
        <span className="font-mono text-[17px] font-semibold tabular-nums tracking-[-0.02em] text-foreground">
          {result.ratio.toFixed(2)}:1
        </span>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {badges.map((badge) => (
          <span
            key={badge.label}
            className={cn(
              "rounded-full border px-2 py-0.5 text-[10px] font-medium",
              badge.pass
                ? "border-success-border bg-success-soft text-success"
                : "border-danger-border bg-danger-soft text-danger",
            )}
          >
            {badge.label} {badge.pass ? "pass" : "fail"}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function ColorConverter() {
  const [input, setInput] = useState(SAMPLE_COLOR);
  const inputRef = useRef<HTMLInputElement>(null);

  const parsed = useMemo(() => {
    if (input.trim() === "") {
      return { color: null, error: null as string | null };
    }
    try {
      return { color: parseColor(input), error: null as string | null };
    } catch (error) {
      return {
        color: null,
        error: error instanceof ColorToolError ? error.message : "Could not read that color.",
      };
    }
  }, [input]);

  const color = parsed.color;
  const error = parsed.error;
  const formats = useMemo(() => (color ? formatColor(color) : null), [color]);
  const contrasts = useMemo(
    () =>
      color
        ? [contrastAgainst(color, "white"), contrastAgainst(color, "black")]
        : [],
    [color],
  );
  const pickerValue = color ? rgbToHex(color) : SAMPLE_COLOR;
  const isEmpty = input.trim() === "";
  const copyAll = formats
    ? FORMAT_LABELS.map((format) => `${format.label}: ${formats[format.key]}`).join("\n")
    : "";

  const clear = () => {
    setInput("");
    inputRef.current?.focus();
  };

  const loadSample = () => setInput(SAMPLE_COLOR);

  return (
    <div>
      <div className="panel panel-focus">
        <div className="panel-head">
          <span className="panel-label">
            <Palette className="h-3.5 w-3.5" aria-hidden="true" />
            Color value
          </span>
          <div className="flex items-center gap-0.5">
            <Button variant="ghost" size="sm" onClick={loadSample} title="Load sample color">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sample</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={clear} disabled={!input} title="Clear input">
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Clear</span>
            </Button>
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <label
            htmlFor="color-input"
            className="block font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted"
          >
            HEX, RGB, or HSL
          </label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="color"
              value={pickerValue}
              onChange={(event) => setInput(event.target.value)}
              aria-label="Pick a color"
              title="Pick a color"
              className="h-11 w-14 shrink-0 cursor-pointer rounded-lg border border-border bg-surface p-1"
            />
            <input
              ref={inputRef}
              id="color-input"
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              aria-invalid={Boolean(error)}
              aria-describedby="color-input-hint"
              placeholder="#127a55, rgb(18 122 85), or hsl(159 74% 27%)"
              className="input h-11 flex-1 font-mono text-[14px]"
            />
          </div>
          <p id="color-input-hint" className="mt-2.5 text-xs leading-relaxed text-muted">
            Accepts HEX (3, 4, 6, or 8 digits), rgb(), rgba(), hsl(), and hsla(). Alpha can be a
            number from 0 to 1 or a percentage.
          </p>

          {error && (
            <div className="alert alert-error mt-4" role="alert">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">Could not read this color</p>
                <p className="mt-0.5 break-words">{error}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="panel flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <Palette className="h-3.5 w-3.5" aria-hidden="true" />
              Preview
            </span>
            {formats && (
              <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted">
                {color && color.a < 1 ? "Alpha on" : "Opaque"}
              </span>
            )}
          </div>

          <div className="flex flex-1 flex-col p-4 sm:p-5">
            {!formats ? (
              <div className="flex min-h-[260px] flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-border px-5 py-10 text-center">
                <span className="grid h-12 w-12 place-items-center rounded-2xl border border-border bg-surface-2 text-muted">
                  <Palette className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-4 text-sm font-semibold text-foreground">
                  {isEmpty ? "Enter a color to start" : "Fix the color value"}
                </p>
                <p className="mt-1.5 max-w-xs text-[13px] leading-relaxed text-muted">
                  {isEmpty
                    ? "Type a color such as #127a55, or use the color picker. A preview and contrast results will appear here."
                    : "The preview and contrast results will appear when the color is valid."}
                </p>
              </div>
            ) : (
              <>
                <div
                  className="grid min-h-[170px] flex-1 place-items-center rounded-2xl border border-border p-5"
                  style={{
                    backgroundColor: "#ffffff",
                    backgroundImage:
                      color && color.a < 1
                        ? "linear-gradient(45deg, #d9ddd6 25%, transparent 25%, transparent 75%, #d9ddd6 75%), linear-gradient(45deg, #d9ddd6 25%, transparent 25%, transparent 75%, #d9ddd6 75%)"
                        : undefined,
                    backgroundSize: color && color.a < 1 ? "16px 16px" : undefined,
                    backgroundPosition: color && color.a < 1 ? "0 0, 8px 8px" : undefined,
                  }}
                >
                  <span
                    className="grid h-28 w-full max-w-[220px] place-items-center rounded-xl border border-black/10 font-mono text-[13px] font-semibold shadow-sm"
                    style={{
                      backgroundColor: formats.hex,
                      color:
                        contrasts[0] && contrasts[1] && contrasts[0].ratio >= contrasts[1].ratio
                          ? "#ffffff"
                          : "#111111",
                    }}
                  >
                    {formats.hex.toUpperCase()}
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {contrasts.map((contrast) => (
                    <ContrastCard key={contrast.background} result={contrast} />
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="font-medium">
              {formats && color
                ? `R ${color.r} · G ${color.g} · B ${color.b}${color.a < 1 ? ` · A ${numberLabel(color.a)}` : ""}`
                : "WCAG contrast uses 4.5:1 for normal text (AA)"}
            </span>
            <span className="hidden shrink-0 font-mono text-[11px] sm:inline">WCAG 2.1</span>
          </div>
        </div>

        <div className="panel flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <Palette className="h-3.5 w-3.5" aria-hidden="true" />
              Formats
            </span>
            <CopyButton
              text={copyAll}
              label="Copy all"
              copiedLabel="Copied all"
              size="sm"
              disabled={!formats}
            />
          </div>

          {formats ? (
            <div className="flex-1 divide-y divide-border">
              {FORMAT_LABELS.map((format) => (
                <div
                  key={format.key}
                  className="flex items-center justify-between gap-4 px-4 py-4 sm:px-5"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                      {format.label}
                    </div>
                    <code className="mt-1 block break-all font-mono text-[13.5px] leading-relaxed text-foreground">
                      {formats[format.key]}
                    </code>
                  </div>
                  <CopyButton
                    text={formats[format.key]}
                    label={`Copy ${format.label}`}
                    iconOnly
                    variant="ghost"
                    size="sm"
                    className="shrink-0"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
              <span className="grid h-11 w-11 place-items-center rounded-xl border border-border bg-surface-2 text-muted">
                <Copy className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-medium text-foreground">No formats yet</p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted">
                Enter a valid color to see HEX, RGB, HSL, and HSV values.
              </p>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="truncate font-medium">
              {formats
                ? "Values update as you type"
                : `${formatNumber(input.length)} characters entered`}
            </span>
            <span className="hidden shrink-0 font-mono text-[11px] sm:inline">
              CSS color values
            </span>
          </div>
        </div>
      </div>

      <p className="mt-3 text-center font-mono text-[11px] leading-relaxed text-muted/80">
        WCAG 2.1 needs 4.5:1 for normal text (AA), 7:1 for normal text (AAA), 3:1 for large text
        (AA), and 4.5:1 for large text (AAA). Large text is 18 pt or 14 pt bold.
      </p>
    </div>
  );
}

function numberLabel(value: number): string {
  return String(Number(value.toFixed(3)));
}
