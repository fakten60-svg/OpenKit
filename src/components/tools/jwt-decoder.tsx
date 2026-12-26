"use client";

import { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Clock,
  FileJson,
  KeyRound,
  Lock,
  RotateCcw,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { encodeBase64 } from "@/lib/tool-logic/base64";
import { JwtError, decodeJwt, type DecodedJwt, type JwtClaimStatus } from "@/lib/tool-logic/jwt";
import { cn, formatNumber } from "@/lib/utils";

const SAMPLE_HEADER = { alg: "HS256", typ: "JWT" };
const SAMPLE_PAYLOAD = {
  sub: "devkit_demo",
  name: "Ada Lovelace",
  role: "developer",
  iat: 1735689600,
  exp: 4102444800,
};
const SAMPLE_JWT = [
  encodeBase64(JSON.stringify(SAMPLE_HEADER), true),
  encodeBase64(JSON.stringify(SAMPLE_PAYLOAD), true),
  "c2FtcGxlLXNpZ25hdHVyZQ",
].join(".");

const CLAIM_STATUS_STYLES: Record<JwtClaimStatus, string> = {
  valid: "border-success-border bg-success-soft text-success",
  issued: "border-border bg-surface text-muted",
  expired: "border-danger-border bg-danger-soft text-danger",
  "not-yet-valid": "border-warning-border bg-warning-soft text-warning",
};

interface DecodeState {
  data: DecodedJwt | null;
  error: string | null;
}

export default function JwtDecoder() {
  const [input, setInput] = useState(SAMPLE_JWT);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const isEmpty = input.trim() === "";

  const decoded: DecodeState = useMemo(() => {
    if (isEmpty) return { data: null, error: null };

    try {
      return { data: decodeJwt(input), error: null };
    } catch (error) {
      return {
        data: null,
        error: error instanceof JwtError ? error.message : "Could not decode this token.",
      };
    }
  }, [input, isEmpty]);

  const data = decoded.data;
  const lineCount = input === "" ? 0 : input.split(/\r\n|\r|\n/).length;

  const loadSample = () => setInput(SAMPLE_JWT);
  const clear = () => {
    setInput("");
    inputRef.current?.focus();
  };

  return (
    <div>
      <div className="panel panel-focus">
        <div className="panel-head">
          <span className="panel-label">
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            Encoded token
          </span>
          <div className="flex items-center gap-0.5">
            <Button variant="ghost" size="sm" onClick={loadSample} title="Load sample token">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sample</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={clear} disabled={!input} title="Clear token">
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
          aria-label="JSON Web Token"
          aria-invalid={Boolean(decoded.error)}
          placeholder="Paste a JWT here: header.payload.signature"
          className="code-area scroll-slim min-h-[140px] resize-y text-[12.5px] leading-relaxed"
        />

        <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                isEmpty ? "bg-border-strong" : decoded.error ? "bg-danger" : "bg-success",
              )}
              aria-hidden="true"
            />
            {isEmpty
              ? "Waiting for a token"
              : decoded.error
                ? "Could not decode"
                : `Decoded locally · ${data?.claims.length ?? 0} time ${data?.claims.length === 1 ? "claim" : "claims"}`}
          </span>
          <span className="shrink-0 font-mono text-[11px] tabular-nums">
            {formatNumber(input.length)} chars · {lineCount} {lineCount === 1 ? "line" : "lines"}
          </span>
        </div>
      </div>

      <div className="alert alert-warning mt-4">
        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <p>
          <span className="font-semibold">The signature is not verified.</span> DevKit only decodes the
          token in your browser. Treat these values as untrusted until your server checks the
          signature.
        </p>
      </div>

      {decoded.error && (
        <div className="alert alert-error mt-4" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Could not decode this token</p>
            <p className="mt-0.5 break-words">{decoded.error}</p>
          </div>
        </div>
      )}

      {isEmpty ? (
        <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed border-border-strong bg-surface/50 px-6 py-12 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-2xl border border-border bg-surface text-muted">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-base font-semibold tracking-[-0.015em] text-foreground">
            Paste a token to inspect it
          </h2>
          <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">
            The header, payload, and time claims will appear here. Tokens are never sent to a server.
          </p>
        </div>
      ) : data ? (
        <div className="mt-4" aria-live="polite">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="panel flex flex-col">
              <div className="panel-head">
                <span className="panel-label">
                  <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                  Header
                </span>
                <CopyButton text={data.headerJson} label="Copy header" copiedLabel="Copied" size="sm" />
              </div>
              <pre className="scroll-slim max-h-[240px] flex-1 overflow-auto p-4 font-mono text-[12.5px] leading-relaxed text-foreground sm:px-5">
                <code>{data.headerJson}</code>
              </pre>
              <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
                <span>
                  Algorithm:{" "}
                  <code className="font-mono text-foreground/85">{data.algorithm ?? "not set"}</code>
                </span>
                <span className="font-mono text-[11px]">
                  {Object.keys(data.header).length} {Object.keys(data.header).length === 1 ? "field" : "fields"}
                </span>
              </div>
            </div>

            <div className="panel flex flex-col">
              <div className="panel-head">
                <span className="panel-label">
                  <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
                  Payload
                </span>
                <CopyButton text={data.payloadJson} label="Copy payload" copiedLabel="Copied" size="sm" />
              </div>
              <pre className="scroll-slim max-h-[320px] flex-1 overflow-auto p-4 font-mono text-[12.5px] leading-relaxed text-foreground sm:px-5">
                <code>{data.payloadJson}</code>
              </pre>
              <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/40 px-4 py-2.5 text-[11.5px] text-muted">
                <span>
                  <code className="font-mono text-foreground/85">{Object.keys(data.payload).length}</code>{" "}
                  top-level {Object.keys(data.payload).length === 1 ? "claim" : "claims"}
                </span>
                <span className="font-mono text-[11px]">JSON</span>
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="panel flex flex-col">
              <div className="panel-head">
                <span className="panel-label">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Time claims
                  <span className="rounded-md border border-border bg-surface px-1.5 py-0.5 text-[9.5px] tracking-[0.06em] text-muted">
                    {data.claims.length}
                  </span>
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4 sm:p-5">
                {data.claims.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border px-4 py-8 text-center">
                    <p className="text-sm font-medium text-foreground">No time claims found</p>
                    <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted">
                      This payload has no numeric <code className="font-mono">exp</code>,{" "}
                      <code className="font-mono">nbf</code>, or <code className="font-mono">iat</code>{" "}
                      claim. Check the payload for custom date fields.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-3">
                    {data.claims.map((claim) => (
                      <div
                        key={claim.name}
                        className="rounded-xl border border-border bg-surface-2/45 p-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                            {claim.name}
                          </span>
                          <span
                            className={cn(
                              "rounded-full border px-2 py-0.5 text-[10px] font-medium",
                              CLAIM_STATUS_STYLES[claim.status],
                            )}
                          >
                            {claim.statusLabel}
                          </span>
                        </div>
                        <p className="mt-2 text-[13px] font-semibold tracking-[-0.01em] text-foreground">
                          {claim.label}
                        </p>
                        <p className="mt-1 break-all font-mono text-[11px] leading-relaxed text-muted">
                          {claim.iso}
                        </p>
                        <p className="mt-2 font-mono text-[10.5px] text-muted/75">
                          {formatNumber(claim.value)} s
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="panel flex flex-col">
              <div className="panel-head">
                <span className="panel-label">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  Signature
                  <span
                    className={cn(
                      "rounded-md border px-1.5 py-0.5 text-[9.5px] tracking-[0.06em]",
                      data.hasSignature
                        ? "border-warning-border bg-warning-soft text-warning"
                        : "border-border bg-surface text-muted",
                    )}
                  >
                    {data.hasSignature ? "NOT VERIFIED" : "MISSING"}
                  </span>
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4 sm:p-5">
                {data.hasSignature ? (
                  <>
                    <p className="text-xs leading-relaxed text-muted">
                      The signature segment is present. DevKit does not verify it because verification
                      needs the issuer&apos;s secret or public key.
                    </p>
                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-border bg-surface-2/50 p-3">
                      <code className="min-w-0 flex-1 break-all font-mono text-[11px] leading-relaxed text-foreground/85">
                        {data.signature}
                      </code>
                      <CopyButton
                        text={data.signature}
                        label="Copy signature"
                        iconOnly
                        variant="ghost"
                        size="sm"
                        className="shrink-0"
                      />
                    </div>
                  </>
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border px-4 py-6 text-center">
                    <p className="text-sm font-medium text-foreground">No signature segment</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      An unsigned token cannot prove who created it. Never trust one for access
                      control.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
