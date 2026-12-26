"use client";

import { useMemo, useRef, useState } from "react";
import { AlertCircle, Check, Terminal, Trash2, X } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import {
  PERMISSION_PRESETS,
  PermissionToolError,
  convertPermissions,
} from "@/lib/tool-logic/permissions";
import { cn } from "@/lib/utils";

const ROLES = ["owner", "group", "other"] as const;
const SPECIAL_BITS = [
  { key: "setuid", label: "Setuid", digit: "4" },
  { key: "setgid", label: "Setgid", digit: "2" },
  { key: "sticky", label: "Sticky", digit: "1" },
] as const;

export default function UnixPermissionsConverter() {
  const [input, setInput] = useState("755");
  const inputRef = useRef<HTMLInputElement>(null);

  const converted = useMemo(() => {
    if (input.trim() === "") {
      return { data: null, error: null as string | null };
    }
    try {
      return { data: convertPermissions(input), error: null as string | null };
    } catch (error) {
      return {
        data: null,
        error:
          error instanceof PermissionToolError
            ? error.message
            : "Could not read these permissions.",
      };
    }
  }, [input]);

  const result = converted.data;
  const error = converted.error;
  const isEmpty = input.trim() === "";

  const clear = () => {
    setInput("");
    inputRef.current?.focus();
  };

  return (
    <div>
      <div className="panel panel-focus">
        <div className="panel-head">
          <span className="panel-label">
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            Octal or symbolic mode
          </span>
          <Button variant="ghost" size="sm" onClick={clear} disabled={!input} title="Clear input">
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Clear</span>
          </Button>
        </div>

        <div className="p-4 sm:p-5">
          <label
            htmlFor="permission-input"
            className="block font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted"
          >
            Permissions
          </label>
          <input
            ref={inputRef}
            id="permission-input"
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            aria-invalid={Boolean(error)}
            aria-describedby="permission-input-hint"
            placeholder="755 or rwxr-xr-x"
            className="input mt-2 h-11 font-mono text-[15px]"
          />
          <p id="permission-input-hint" className="mt-2.5 text-xs leading-relaxed text-muted">
            Type 3 or 4 octal digits such as 755 or 4755, or 9 symbolic characters such as
            rwxr-xr-x or rwsr-xr-x. A leading file type character like d is accepted.
          </p>

          {error && (
            <div className="alert alert-error mt-4" role="alert">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">Could not read these permissions</p>
                <p className="mt-0.5 break-words">{error}</p>
              </div>
            </div>
          )}

          <div className="mt-5 border-t border-border pt-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
              Common modes
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {PERMISSION_PRESETS.map((preset) => {
                const active = result?.octal === preset.octal;
                return (
                  <button
                    key={preset.octal}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setInput(preset.octal)}
                    className={cn(
                      "rounded-lg border px-2.5 py-1.5 font-mono text-[11px] outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-accent/60",
                      active
                        ? "border-transparent bg-foreground text-background"
                        : "border-border bg-surface text-muted hover:border-border-strong hover:text-foreground",
                    )}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="panel mt-4">
        <div className="panel-head">
          <span className="panel-label">
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            Permission breakdown
          </span>
          <CopyButton
            text={result?.command ?? ""}
            label="Copy chmod"
            copiedLabel="Copied"
            size="sm"
            disabled={!result}
          />
        </div>

        {result ? (
          <>
            <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-surface-2/40 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                      Octal
                    </span>
                    <CopyButton
                      text={result.octal}
                      label="Copy octal"
                      iconOnly
                      variant="ghost"
                      size="sm"
                      className="-my-1 -mr-1 h-7 w-7"
                    />
                  </div>
                  <p className="mt-1.5 font-mono text-[26px] font-semibold leading-none tracking-[-0.03em] text-foreground">
                    {result.octal}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-surface-2/40 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                      Symbolic
                    </span>
                    <CopyButton
                      text={result.symbolic}
                      label="Copy symbolic"
                      iconOnly
                      variant="ghost"
                      size="sm"
                      className="-my-1 -mr-1 h-7 w-7"
                    />
                  </div>
                  <p className="mt-1.5 break-all font-mono text-[21px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
                    {result.symbolic}
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {ROLES.map((role) => (
                  <div key={role} className="rounded-xl border border-border bg-surface-2/40 p-4">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                      {role}
                    </span>
                    <p className="mt-1.5 font-mono text-[22px] font-semibold leading-none tracking-[0.04em] text-foreground">
                      {result[role]}
                    </p>
                    <p className="mt-2 text-[11px] text-muted">
                      {result[role].includes("r") ? "read " : ""}
                      {result[role].includes("w") ? "write " : ""}
                      {/[xst]/i.test(result[role]) ? "execute" : ""}
                      {!/[xst]/i.test(result[role]) ? "no execute" : ""}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-border px-4 py-4 sm:px-5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                Special bits
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {SPECIAL_BITS.map((bit) => {
                  const active = result.special[bit.key];
                  return (
                    <span
                      key={bit.key}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11.5px] font-medium",
                        active
                          ? "border-accent/30 bg-accent-soft text-foreground"
                          : "border-border bg-surface-2/40 text-muted",
                      )}
                    >
                      {active ? (
                        <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      ) : (
                        <X className="h-3.5 w-3.5 text-muted/60" aria-hidden="true" />
                      )}
                      {bit.label}
                      <span className="font-mono text-[10px] text-muted">({bit.digit})</span>
                      <span className="sr-only">{active ? " is set" : " is not set"}</span>
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-border px-4 py-4 sm:px-5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                chmod command
              </p>
              <div className="mt-2.5 flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-2/40 px-3.5 py-3">
                <code className="min-w-0 flex-1 break-all font-mono text-[13px] text-foreground">
                  {result.command}
                </code>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-2xl border border-border bg-surface-2 text-muted">
              <Terminal className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-4 text-sm font-semibold text-foreground">
              {isEmpty ? "Enter a permission mode" : "Fix the permission mode"}
            </p>
            <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted">
              {isEmpty
                ? "Type an octal or symbolic mode, or pick a common mode above. The breakdown and chmod command will appear here."
                : "The breakdown will appear when the permission value is valid."}
            </p>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted sm:px-5">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                error ? "bg-danger" : result ? "bg-success" : "bg-border-strong",
              )}
              aria-hidden="true"
            />
            {error
              ? "Check the value"
              : result
                ? `Octal ${result.octal} converts to ${result.symbolic}`
                : "Waiting for input"}
          </span>
          <span className="hidden shrink-0 font-mono text-[11px] sm:inline">
            Unix · Linux · macOS
          </span>
        </div>
      </div>
    </div>
  );
}
