import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { tools, type ToolDefinition } from "@/lib/tools";

export function RelatedTools({ related }: { related: ToolDefinition[] }) {
  if (related.length === 0) return null;

  return (
    <section className="mt-14 border-t border-border pt-8" aria-labelledby="more-tools">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="more-tools" className="text-base font-semibold text-foreground">
          Related tools
        </h2>
        <Link
          href="/#tools"
          className="inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          All {tools.length} tools
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-4 grid gap-x-10 border-t border-border sm:grid-cols-2">
        {related.map((tool) => (
          <Link
            key={tool.slug}
            href={`/tools/${tool.slug}`}
            className="group flex items-start justify-between gap-4 border-b border-border px-1 py-4 outline-none transition-colors hover:bg-surface-2/60 focus-visible:bg-surface-2 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset"
          >
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-foreground transition-colors group-hover:text-accent">
                {tool.name}
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-muted">{tool.tagline}</span>
            </span>
            <ArrowUpRight
              className="mt-1 h-3.5 w-3.5 shrink-0 text-muted/70 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
