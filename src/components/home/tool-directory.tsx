"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, SearchX, X } from "lucide-react";
import { ToolCard } from "@/components/tool-card";
import { Button } from "@/components/ui/button";
import { filterTools } from "@/lib/search";
import {
  getCategory,
  toolCategories,
  tools,
  type ToolCategoryFilter,
} from "@/lib/tools";
import { cn } from "@/lib/utils";

const CATEGORY_COUNTS = toolCategories.map((category) => ({
  ...category,
  count: tools.filter((tool) => tool.category === category.id).length,
}));

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

export function ToolDirectory() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ToolCategoryFilter>("all");
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => filterTools(tools, query, category), [query, category]);
  const trimmedQuery = query.trim();
  const hasFilters = trimmedQuery !== "" || category !== "all";

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isEditableTarget(event.target)) return;
      if (document.querySelector('[role="dialog"]')) return;
      const input = inputRef.current;
      if (!input) return;
      event.preventDefault();
      input.focus({ preventScroll: true });
      input.scrollIntoView({ block: "center" });
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const clearFilters = () => {
    setQuery("");
    setCategory("all");
    inputRef.current?.focus();
  };

  return (
    <section id="tools" className="relative scroll-mt-16 border-t border-border/70 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
              The toolkit
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-foreground sm:text-[2.35rem] sm:leading-[1.1]">
              Pick a tool. Get it done.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted sm:text-base">
              {tools.length} focused tools for the small jobs that slow you down. Search by name, or
              browse the collection.
            </p>
          </div>
          <div className="hidden items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted sm:flex">
            <span>{tools.length} tools</span>
            <span className="h-1 w-1 rounded-full bg-border-strong" aria-hidden="true" />
            <span>0 accounts</span>
          </div>
        </div>

        <div className="relative mt-8">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            id="tool-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape" && query) {
                event.preventDefault();
                setQuery("");
              }
            }}
            placeholder='Search tools — try "json", "qr", or "decode"'
            aria-label="Search tools"
            aria-controls="tool-grid"
            autoComplete="off"
            spellCheck={false}
            className="h-14 w-full rounded-xl border border-border bg-surface pl-11 pr-20 text-[15px] text-foreground shadow-[var(--shadow-card)] outline-none transition-all duration-200 placeholder:text-muted/70 focus:border-accent focus:ring-4 focus:ring-accent-soft"
          />
          <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1">
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="grid h-7 w-7 place-items-center rounded-md text-muted transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <kbd className="kbd hidden sm:inline-flex" title="Press / to search">
                /
              </kbd>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filter tools by category">
          <button
            type="button"
            aria-pressed={category === "all"}
            onClick={() => setCategory("all")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-accent/60",
              category === "all"
                ? "border-foreground bg-foreground text-background shadow-sm"
                : "border-border bg-surface text-muted hover:border-border-strong hover:text-foreground",
            )}
          >
            All tools
            <span className={cn("text-[10.5px] tabular-nums", category === "all" ? "opacity-65" : "opacity-60")}>
              {tools.length}
            </span>
          </button>
          {CATEGORY_COUNTS.map((item) => {
            const active = category === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(item.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-accent/60",
                  active
                    ? "border-foreground bg-foreground text-background shadow-sm"
                    : "border-border bg-surface text-muted hover:border-border-strong hover:text-foreground",
                )}
              >
                {item.label}
                <span className={cn("text-[10.5px] tabular-nums", active ? "opacity-65" : "opacity-60")}>
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between gap-4">
          <p className="text-xs text-muted" role="status" aria-live="polite">
            {hasFilters ? (
              <>
                Showing <span className="font-medium text-foreground">{results.length}</span>{" "}
                {results.length === 1 ? "tool" : "tools"}
                {trimmedQuery && (
                  <>
                    {" "}
                    for “<span className="font-medium text-foreground">{trimmedQuery}</span>”
                  </>
                )}
                {category !== "all" && (
                  <>
                    {" "}
                    in <span className="font-medium text-foreground">{getCategory(category).label}</span>
                  </>
                )}
              </>
            ) : (
              <>
                <span className="font-medium text-foreground">{tools.length}</span> tools, ready to use
              </>
            )}
          </p>
          <p className="hidden items-center gap-1.5 text-xs text-muted sm:flex">
            Press <kbd className="kbd">/</kbd> to search
          </p>
        </div>

        {results.length > 0 ? (
          <div id="tool-grid" className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((tool, index) => (
              <ToolCard key={tool.slug} tool={tool} index={index} />
            ))}
          </div>
        ) : (
          <div
            id="tool-grid"
            className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-border-strong bg-surface/50 px-6 py-14 text-center"
          >
            <span className="grid h-12 w-12 place-items-center rounded-xl border border-border bg-surface text-muted shadow-sm">
              <SearchX className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-base font-semibold text-foreground">
              No tools match your search
            </h3>
            <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">
              Try a shorter keyword, check the spelling, or clear the filters to see all {tools.length}{" "}
              tools.
            </p>
            <Button variant="secondary" size="sm" className="mt-5" onClick={clearFilters}>
              Clear filters
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
