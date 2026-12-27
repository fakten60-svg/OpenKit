import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ToolIcon } from "@/components/tools/tool-icons";
import { getCategory, type ToolDefinition } from "@/lib/tools";

export function ToolCard({ tool, index }: { tool: ToolDefinition; index: number }) {
  const category = getCategory(tool.category);

  return (
    <Link
      href={`/tools/${tool.slug}`}
      data-tone={tool.category}
      style={{ animationDelay: `${Math.min(index, 9) * 35}ms` }}
      className="tool-card group relative flex animate-card-in flex-col rounded-2xl p-5 outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="icon-tile grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-[1.04]">
          <ToolIcon name={tool.icon} className="h-[21px] w-[21px]" />
        </span>
        <span className="pt-0.5 font-mono text-[11px] tabular-nums text-muted/65" aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      <div className="mt-5 flex-1">
        <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-[var(--tone)]">
          {category.shortLabel}
        </div>
        <h3 className="mt-1.5 text-[17px] font-semibold tracking-[-0.015em] text-foreground">
          {tool.name}
        </h3>
        <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{tool.tagline}</p>
      </div>

      <div className="mt-5 flex items-center gap-1.5 border-t border-border/70 pt-4 text-xs font-medium text-muted transition-colors duration-300 group-hover:text-[var(--tone)]">
        Open tool
        <ArrowRight
          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}
