"use client";

import { useMemo, useRef, useState } from "react";
import { AlertCircle, Regex, RotateCcw, SearchX, Trash2 } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import {
  MAX_REGEX_MATCHES,
  buildHighlightSegments,
  runRegex,
  type RegexResult,
} from "@/lib/tool-logic/regex";
import { cn, formatNumber } from "@/lib/utils";

type FlagId = "i" | "m" | "s" | "u";

const FLAG_OPTIONS: Array<{ id: FlagId; title: string }> = [
  { id: "i", title: "Ignore case" },
  { id: "m", title: "Multiline: ^ and $ match each line" },
  { id: "s", title: "Dot matches newline characters" },
  { id: "u", title: "Unicode mode for code point escapes" },
];

const DEFAULT_PATTERN = "(?<user>[\\w.+-]+)@(?<domain>[\\w-]+\\.[\\w.]+)";
const DEFAULT_TEST_STRING =
  "Contact ada@example.com or grace@devkit.dev for help.\nNot an email: hello@world or @example.com";

const EMPTY_FLAGS: Record<FlagId, boolean> = { i: false, m: false, s: false, u: false };

export default function RegexTester() {
  const [pattern, setPattern] = useState(DEFAULT_PATTERN);
  const [enabledFlags, setEnabledFlags] = useState<Record<FlagId, boolean>>(EMPTY_FLAGS);
  const [testString, setTestString] = useState(DEFAULT_TEST_STRING);
  const testStringRef = useRef<HTMLTextAreaElement>(null);

  const activeFlags = useMemo(
    () => `g${FLAG_OPTIONS.filter((flag) => enabledFlags[flag.id]).map((flag) => flag.id).join("")}`,
    [enabledFlags],
  );

  const result: RegexResult = useMemo(() => {
    if (pattern === "") {
      return { valid: true, matches: [], truncated: false };
    }
    return runRegex(pattern, activeFlags, testString);
  }, [activeFlags, pattern, testString]);

  const segments = useMemo(
    () => buildHighlightSegments(testString, result.matches),
    [result.matches, testString],
  );

  const visibleMatches = result.matches.slice(0, 100);
  const copyPayload = useMemo(
    () =>
      JSON.stringify(
        {
          pattern,
          flags: activeFlags,
          matches: result.matches,
          truncated: result.truncated,
        },
        null,
        2,
      ),
    [activeFlags, pattern, result.matches, result.truncated],
  );

  const lineCount = testString === "" ? 0 : testString.split(/\r\n|\r|\n/).length;
  const matchCountLabel = result.truncated
    ? `${MAX_REGEX_MATCHES}+ matches`
    : `${result.matches.length} ${result.matches.length === 1 ? "match" : "matches"}`;

  const toggleFlag = (flag: FlagId) => {
    setEnabledFlags((current) => ({ ...current, [flag]: !current[flag] }));
  };

  const resetSample = () => {
    setPattern(DEFAULT_PATTERN);
    setEnabledFlags(EMPTY_FLAGS);
    setTestString(DEFAULT_TEST_STRING);
  };

  const clearTestString = () => {
    setTestString("");
    testStringRef.current?.focus();
  };

  return (
    <div>
      <div className="mb-4">
        <div className="panel panel-focus">
          <div className="panel-head">
            <span className="panel-label">
              <Regex className="h-3.5 w-3.5" aria-hidden="true" />
              Regular expression
            </span>
            <Button variant="ghost" size="sm" onClick={resetSample} title="Restore the sample pattern and text">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Reset</span>
            </Button>
          </div>

          <div className="flex items-center gap-1.5 px-4 py-3.5 sm:px-5">
            <span className="select-none font-mono text-base text-muted/60" aria-hidden="true">
              /
            </span>
            <input
              type="text"
              value={pattern}
              onChange={(event) => setPattern(event.target.value)}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              aria-label="Regular expression pattern"
              aria-invalid={Boolean(result.error)}
              placeholder="Enter a regular expression"
              className="min-w-0 flex-1 bg-transparent py-1 font-mono text-[13.5px] text-foreground outline-none placeholder:text-muted/60"
            />
            <span className="select-none font-mono text-base text-muted/60" aria-hidden="true">
              /
            </span>
            <span className="ml-0.5 min-w-[2.5rem] shrink-0 font-mono text-xs font-medium text-accent">
              {activeFlags}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-2.5 border-t border-border bg-surface-2/40 px-4 py-3 sm:px-5">
            <span className="mr-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted">
              Flags
            </span>
            {FLAG_OPTIONS.map((flag) => {
              const active = enabledFlags[flag.id];
              return (
                <button
                  key={flag.id}
                  type="button"
                  aria-pressed={active}
                  aria-label={`${flag.id} flag: ${flag.title}`}
                  title={`${flag.id} — ${flag.title}`}
                  onClick={() => toggleFlag(flag.id)}
                  className={cn(
                    "grid h-7 w-8 place-items-center rounded-lg border font-mono text-xs font-semibold outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-accent/60",
                    active
                      ? "border-transparent bg-accent text-accent-foreground shadow-sm"
                      : "border-border bg-surface text-muted hover:border-border-strong hover:text-foreground",
                  )}
                >
                  {flag.id}
                </button>
              );
            })}
            <span className="ml-1 text-[11.5px] text-muted">
              <code className="font-mono text-foreground/80">g</code> is always on to find every match.
            </span>
          </div>
        </div>

        {result.error && (
          <div className="alert alert-error mt-3" role="alert">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">This regular expression is not valid</p>
              <p className="mt-0.5 break-words font-mono text-[12px]">{result.error}</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel panel-focus flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <Regex className="h-3.5 w-3.5" aria-hidden="true" />
              Test string
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearTestString}
              disabled={!testString}
              title="Clear test string"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Clear</span>
            </Button>
          </div>

          <textarea
            ref={testStringRef}
            value={testString}
            onChange={(event) => setTestString(event.target.value)}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            aria-label="Test string"
            placeholder="Type or paste the text you want to test…"
            className="code-area scroll-slim min-h-[280px] flex-1"
          />

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="font-medium">
              {testString === "" ? "Waiting for a test string" : "Tested in your browser"}
            </span>
            <span className="shrink-0 font-mono text-[11px] tabular-nums">
              {formatNumber(testString.length)} chars · {lineCount} {lineCount === 1 ? "line" : "lines"}
            </span>
          </div>
        </div>

        <div className="panel flex flex-col">
          <div className="panel-head">
            <span className="panel-label">
              <Regex className="h-3.5 w-3.5" aria-hidden="true" />
              Matches
              <span
                className={cn(
                  "rounded-md border px-1.5 py-0.5 text-[9.5px] tracking-[0.06em]",
                  result.error
                    ? "border-danger-border bg-danger-soft text-danger"
                    : "border-border bg-surface text-muted",
                )}
                aria-live="polite"
              >
                {result.error
                  ? "INVALID"
                  : pattern === ""
                    ? "NO PATTERN"
                    : matchCountLabel.toUpperCase()}
              </span>
            </span>
            <CopyButton
              text={copyPayload}
              label="Copy JSON"
              copiedLabel="Copied"
              size="sm"
              disabled={result.matches.length === 0}
            />
          </div>

          <div className="scroll-slim max-h-[180px] overflow-auto border-b border-border bg-surface-2/35 p-4 font-mono text-[12.5px] leading-relaxed whitespace-pre-wrap break-words sm:px-5">
            {testString === "" ? (
              <span className="text-muted/70">Type a test string to see it highlighted here.</span>
            ) : (
              segments.map((segment, index) =>
                segment.matchIndex === null ? (
                  <span key={`text-${index}`} className="text-foreground/80">
                    {segment.text}
                  </span>
                ) : (
                  <mark
                    key={`match-${segment.matchIndex}-${index}`}
                    className={cn(
                      "rounded-[3px] py-0.5 text-foreground",
                      segment.matchIndex % 2 === 0 ? "bg-accent/30" : "bg-sky-400/25",
                    )}
                  >
                    {segment.text}
                  </mark>
                ),
              )
            )}
          </div>

          {!result.valid ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
              <span className="grid h-11 w-11 place-items-center rounded-xl border border-danger-border bg-danger-soft text-danger">
                <AlertCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-medium text-foreground">Fix the pattern to continue</p>
              <p className="mt-1 text-xs text-muted">The error message above explains what to change.</p>
            </div>
          ) : pattern === "" ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
              <span className="grid h-11 w-11 place-items-center rounded-xl border border-border bg-surface-2 text-muted">
                <Regex className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-medium text-foreground">Enter a pattern to start</p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted">
                Matches, positions, and capture groups will appear here as you type.
              </p>
            </div>
          ) : result.matches.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
              <span className="grid h-11 w-11 place-items-center rounded-xl border border-border bg-surface-2 text-muted">
                <SearchX className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-medium text-foreground">No matches found</p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted">
                Try a different pattern, add a flag, or change the test string.
              </p>
            </div>
          ) : (
            <ul className="scroll-slim max-h-[360px] flex-1 divide-y divide-border overflow-y-auto" aria-label="Regex matches">
              {visibleMatches.map((match, index) => {
                const namedEntries = match.namedGroups ? Object.entries(match.namedGroups) : [];
                return (
                  <li key={`${match.index}-${index}`} className="px-4 py-3.5 sm:px-5">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 inline-flex h-6 min-w-7 shrink-0 items-center justify-center rounded-md border border-border bg-surface-2 px-1.5 font-mono text-[10.5px] font-semibold tabular-nums text-muted">
                        #{index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <code className="block whitespace-pre-wrap break-all font-mono text-[12.5px] leading-relaxed text-foreground">
                          {match.value === "" ? (
                            <span className="italic text-muted">empty match</span>
                          ) : (
                            match.value
                          )}
                        </code>
                        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10.5px] text-muted">
                          <span>index {match.index}</span>
                          <span>length {match.value.length}</span>
                        </div>

                        {(match.groups.length > 0 || namedEntries.length > 0) && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {match.groups.map((group, groupIndex) => (
                              <span
                                key={`group-${groupIndex}`}
                                className="inline-flex max-w-full items-center gap-1 rounded-md border border-border bg-surface-2/60 px-2 py-0.5 font-mono text-[10.5px] text-muted"
                              >
                                <span className="shrink-0">group {groupIndex + 1}:</span>
                                <span className="break-all text-foreground/85">
                                  {group === undefined ? "undefined" : group === "" ? '""' : group}
                                </span>
                              </span>
                            ))}
                            {namedEntries.map(([name, value]) => (
                              <span
                                key={`named-${name}`}
                                className="inline-flex max-w-full items-center gap-1 rounded-md border border-accent/25 bg-accent-soft px-2 py-0.5 font-mono text-[10.5px] text-accent"
                              >
                                <span className="shrink-0">{name}:</span>
                                <span className="break-all">
                                  {value === undefined ? "undefined" : value === "" ? '""' : value}
                                </span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
            <span className="truncate">
              {result.truncated
                ? `Stopped at ${MAX_REGEX_MATCHES} matches. Use a stricter pattern.`
                : result.matches.length > 100
                  ? `Showing the first 100 of ${formatNumber(result.matches.length)} matches.`
                  : "Matches update as you type."}
            </span>
            <span className="hidden shrink-0 font-mono text-[11px] sm:inline">JavaScript RegExp</span>
          </div>
        </div>
      </div>
    </div>
  );
}
