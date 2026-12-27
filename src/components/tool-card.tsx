import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ToolDefinition } from "@/lib/tools";

export function ToolCard({ tool }: { tool: ToolDefinition }) {
  return (
    <Link
      href={`/tools/${tool.slug}`}
      data-tone={tool.category}
      className="tool-card group flex items-start justify-between gap-4 border-b border-border px-1 py-4 outline-none hover:bg-surface-2/60 focus-visible:bg-surface-2 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset"
    >
      <span className="min-w-0">
        <h3 className="text-base font-semibold tracking-[-0.01em] text-foreground transition-colors group-hover:text-accent">
          {tool.name}
        </h3>
        <span className="mt-1 block text-sm leading-relaxed text-muted">{tool.tagline}</span>
      </span>

      <ArrowRight
        className="mt-1 h-4 w-4 shrink-0 text-muted/70 transition-all group-hover:translate-x-0.5 group-hover:text-accent"
        aria-hidden="true"
      />
    </Link>
  );
}
