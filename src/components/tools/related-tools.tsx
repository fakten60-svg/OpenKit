import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ToolIcon } from "@/components/tools/tool-icons";
import { tools, type ToolDefinition } from "@/lib/tools";

export function RelatedTools({ related }: { related: ToolDefinition[] }) {
  if (related.length === 0) return null;

  return (
    <section className="mt-14 border-t border-border pt-10" aria-labelledby="more-tools">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="more-tools" className="text-lg font-semibold tracking-[-0.025em] text-foreground">
          More tools to try
        </h2>
        <Link
          href="/#tools"
          className="inline-flex items-center gap-1.5 rounded-sm text-xs font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Browse all {tools.length}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {related.map((tool) => (
          <Link
            key={tool.slug}
            href={`/tools/${tool.slug}`}
            data-tone={tool.category}
            className="tool-card group flex items-start gap-3.5 rounded-2xl p-4 outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span className="icon-tile grid h-10 w-10 shrink-0 place-items-center rounded-xl">
              <ToolIcon name={tool.icon} className="h-[18px] w-[18px]" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold tracking-[-0.01em] text-foreground">
                  {tool.name}
                </span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0 text-muted/60 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--tone)]"
                  aria-hidden="true"
                />
              </span>
              <span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-muted">
                {tool.tagline}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
