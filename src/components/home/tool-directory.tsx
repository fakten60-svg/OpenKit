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

function categoryTabClass(active: boolean): string {
  return cn(
    "-mb-px inline-flex items-center gap-1.5 border-b-2 px-0.5 pb-2.5 pt-1 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/60",
    active
      ? "border-accent text-foreground"
      : "border-transparent text-muted hover:border-border-strong hover:text-foreground",
  );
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
    <section id="tools" className="scroll-mt-16 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-foreground sm:text-[2.35rem]">
            Find a tool
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted sm:text-base">
            Search by name or keyword, or filter the list by category. Each tool opens on one page
            and keeps your input in the browser.
          </p>
        </div>

        <div className="relative mt-8 max-w-2xl">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted"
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
            className="h-12 w-full rounded-md border border-border bg-surface pl-10 pr-14 text-[15px] text-foreground outline-none transition-colors placeholder:text-muted/70 hover:border-border-strong focus:border-accent focus:ring-2 focus:ring-accent/25"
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

        <div className="mt-7 flex flex-col gap-1 border-b border-border sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <div
            className="flex flex-wrap items-center gap-x-6 gap-y-2"
            role="group"
            aria-label="Filter tools by category"
          >
            <button
              type="button"
              aria-pressed={category === "all"}
              onClick={() => setCategory("all")}
              className={categoryTabClass(category === "all")}
            >
              All tools
              <span className="text-xs font-normal tabular-nums text-muted">{tools.length}</span>
            </button>
            {CATEGORY_COUNTS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={category === item.id}
                onClick={() => setCategory(item.id)}
                className={categoryTabClass(category === item.id)}
              >
                {item.label}
                <span className="text-xs font-normal tabular-nums text-muted">{item.count}</span>
              </button>
            ))}
          </div>
          <p className="hidden pb-2.5 text-xs text-muted sm:flex sm:items-center sm:gap-1.5">
            Press <kbd className="kbd">/</kbd> to search
          </p>
        </div>

        <div className="mt-4">
          <p className="text-sm text-muted" role="status" aria-live="polite">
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
                All <span className="font-medium text-foreground">{tools.length}</span> tools
              </>
            )}
          </p>
        </div>

        {results.length > 0 ? (
          <div id="tool-grid" className="mt-3 grid gap-x-10 border-t border-border sm:grid-cols-2">
            {results.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        ) : (
          <div
            id="tool-grid"
            className="mt-4 rounded-lg border border-dashed border-border-strong px-6 py-12 text-center"
          >
            <SearchX className="mx-auto h-5 w-5 text-muted" aria-hidden="true" />
            <h3 className="mt-3 text-base font-semibold text-foreground">
              No tools match your search
            </h3>
            <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-muted">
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
