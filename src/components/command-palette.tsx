"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Search, SearchX, X } from "lucide-react";
import { ToolIcon } from "@/components/tools/tool-icons";
import { OPEN_SEARCH_EVENT } from "@/components/site-header";
import { filterTools } from "@/lib/search";
import { getCategory, tools } from "@/lib/tools";
import { cn } from "@/lib/utils";

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  const results = useMemo(() => filterTools(tools, query), [query]);
  const activeResult = results[activeIndex];

  const close = () => setOpen(false);
  const openPalette = () => {
    setQuery("");
    setActiveIndex(0);
    setOpen(true);
  };

  useEffect(() => {
    const onOpenEvent = () => openPalette();
    const onNavigate = () => setOpen(false);
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) {
          setOpen(false);
        } else {
          setQuery("");
          setActiveIndex(0);
          setOpen(true);
        }
        return;
      }

      if (
        event.key === "Escape" &&
        open
      ) {
        event.preventDefault();
        setOpen(false);
      }
    };

    window.addEventListener(OPEN_SEARCH_EVENT, onOpenEvent);
    window.addEventListener("popstate", onNavigate);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener(OPEN_SEARCH_EVENT, onOpenEvent);
      window.removeEventListener("popstate", onNavigate);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const activeElement = document.activeElement;
    previouslyFocusedRef.current =
      activeElement instanceof HTMLElement && activeElement !== document.body ? activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 30);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
      previouslyFocusedRef.current?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open || !activeResult) return;
    const element = document.getElementById(`command-option-${activeResult.slug}`);
    element?.scrollIntoView({ block: "nearest" });
  }, [activeResult, open, results]);

  if (!open) {
    return null;
  }

  const goToTool = (slug: string) => {
    setOpen(false);
    router.push(`/tools/${slug}`);
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (results.length > 0) setActiveIndex((index) => (index + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (results.length > 0) {
        setActiveIndex((index) => (index - 1 + results.length) % results.length);
      }
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (activeResult) goToTool(activeResult.slug);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  };

  const handlePanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }

    if (event.key !== "Tab") return;

    const focusable = panelRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input, a[href], [tabindex]:not([tabindex="-1"])',
    );
    if (!focusable || focusable.length === 0) return;

    const visible = Array.from(focusable).filter((element) => element.offsetParent !== null);
    if (visible.length === 0) return;

    const first = visible[0];
    const last = visible[visible.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-3 pt-[10vh] sm:px-4 sm:pt-[14vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Search DevKit tools"
    >
      <button
        type="button"
        aria-label="Close search"
        tabIndex={-1}
        onClick={close}
        className="absolute inset-0 cursor-default animate-fade-in bg-black/45 dark:bg-black/70"
      />

      <div
        ref={panelRef}
        onKeyDown={handlePanelKeyDown}
        className="relative w-full max-w-xl overflow-hidden rounded-xl border border-border bg-surface shadow-[0_24px_64px_-24px_rgba(0,0,0,0.45)] animate-pop-in"
      >
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="h-[18px] w-[18px] shrink-0 text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-results"
            aria-autocomplete="list"
            aria-activedescendant={activeResult ? `command-option-${activeResult.slug}` : undefined}
            aria-label="Search tools"
            placeholder={`Search ${tools.length} tools…`}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            autoComplete="off"
            spellCheck={false}
            className="h-14 min-w-0 flex-1 bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted/70"
          />
          <button
            type="button"
            onClick={close}
            aria-label="Close search"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div
          id="command-results"
          role="listbox"
          aria-label="Tools"
          className="scroll-slim max-h-[54vh] overflow-y-auto p-2"
        >
          {results.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-10 text-center">
              <span className="grid h-11 w-11 place-items-center rounded-lg border border-border bg-surface-2 text-muted">
                <SearchX className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-4 text-sm font-medium text-foreground">
                No tools match “{query.trim()}”
              </p>
              <p className="mt-1 text-xs text-muted">
                Try a name like “json”, “qr”, or “hash”.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setActiveIndex(0);
                  inputRef.current?.focus();
                }}
                className="mt-4 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
              >
                Clear search
              </button>
            </div>
          ) : (
            results.map((tool, index) => {
              const selected = index === activeIndex;
              return (
                <button
                  key={tool.slug}
                  id={`command-option-${tool.slug}`}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  data-tone={tool.category}
                  onMouseMove={() => {
                    if (!selected) setActiveIndex(results.indexOf(tool));
                  }}
                  onClick={() => goToTool(tool.slug)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/60",
                    selected ? "bg-surface-2" : "hover:bg-surface-2/60",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-8 w-8 shrink-0 place-items-center",
                      selected ? "text-accent" : "text-muted",
                    )}
                  >
                    <ToolIcon name={tool.icon} className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium text-foreground">{tool.name}</span>
                      <span className="hidden shrink-0 font-mono text-[10px] uppercase tracking-[0.1em] text-muted sm:inline">
                        {getCategory(tool.category).shortLabel}
                      </span>
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-muted">{tool.tagline}</span>
                  </span>
                  {selected && (
                    <span className="hidden shrink-0 items-center gap-1 text-[11px] text-muted sm:flex">
                      <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
                      Open
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/50 px-4 py-2.5 text-[11px] text-muted">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="kbd">↑</kbd>
              <kbd className="kbd">↓</kbd>
              <span className="ml-1 hidden sm:inline">navigate</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="kbd">↵</kbd>
              <span className="ml-1 hidden sm:inline">open</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="kbd">esc</kbd>
              <span className="ml-1 hidden sm:inline">close</span>
            </span>
          </div>
          <span className="shrink-0 font-mono">
            {results.length} / {tools.length}
          </span>
        </div>
      </div>
    </div>
  );
}
