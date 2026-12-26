"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, TriangleAlert } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn, copyToClipboard } from "@/lib/utils";

type CopyState = "idle" | "copied" | "error";

interface CopyButtonProps extends Omit<ButtonProps, "onClick" | "children"> {
  text: string;
  label?: string;
  copiedLabel?: string;
  iconOnly?: boolean;
  disabled?: boolean;
}

export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  iconOnly = false,
  disabled = false,
  variant = "secondary",
  size = "sm",
  className,
  ...props
}: CopyButtonProps) {
  const [state, setState] = useState<CopyState>("idle");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setState("idle");
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [text]);

  const handleCopy = async () => {
    try {
      await copyToClipboard(text);
      setState("copied");
    } catch {
      setState("error");
    }

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setState("idle"), 1800);
  };

  const visibleLabel = state === "copied" ? copiedLabel : state === "error" ? "Copy failed" : label;
  const accessibleLabel = state === "copied" ? copiedLabel : state === "error" ? "Copy failed" : label;

  return (
    <Button
      variant={variant}
      size={iconOnly ? "icon-sm" : size}
      className={cn(
        state === "copied" && "text-success",
        state === "error" && "text-danger",
        className,
      )}
      onClick={handleCopy}
      disabled={disabled || text.length === 0}
      aria-label={iconOnly ? accessibleLabel : undefined}
      title={iconOnly ? accessibleLabel : undefined}
      {...props}
    >
      {state === "copied" ? (
        <Check className="h-3.5 w-3.5" aria-hidden="true" />
      ) : state === "error" ? (
        <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      {!iconOnly && <span>{visibleLabel}</span>}
      {iconOnly && <span className="sr-only">{visibleLabel}</span>}
      <span className="sr-only" role="status" aria-live="polite">
        {state === "copied" ? "Copied to clipboard" : state === "error" ? "Copy failed" : ""}
      </span>
    </Button>
  );
}
