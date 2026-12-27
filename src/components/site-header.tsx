"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { GithubIcon } from "@/components/github-icon";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export const OPEN_SEARCH_EVENT = "devkit:open-search";

const NAV_LINKS = [
  {
    label: "Tools",
    href: "/#tools",
    match: (pathname: string) => pathname === "/" || pathname.startsWith("/tools"),
  },
  { label: "Privacy", href: "/#privacy", match: () => false },
];

function subscribeToPlatform() {
  return () => {};
}

function getPlatformShortcut() {
  return /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent) ? "⌘K" : "Ctrl K";
}

function getServerShortcut() {
  return "⌘K";
}

export function SiteHeader() {
  const pathname = usePathname();
  const shortcut = useSyncExternalStore(
    subscribeToPlatform,
    getPlatformShortcut,
    getServerShortcut,
  );

  const openSearch = () => {
    window.dispatchEvent(new Event(OPEN_SEARCH_EVENT));
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav aria-label="Primary" className="ml-4 hidden items-center gap-0.5 lg:flex">
          {NAV_LINKS.map((link) => {
            const active = link.match(pathname);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active ? "text-foreground" : "text-muted hover:bg-surface-2 hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            );
          })}
          <a
            href={siteConfig.github}
            target="_blank"
            rel="noreferrer"
            className="rounded-md px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
          >
            Open source
          </a>
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search tools"
            aria-keyshortcuts="Control+K Meta+K"
            className="hidden h-9 w-44 items-center justify-between gap-2 rounded-md border border-border bg-surface px-3 text-left text-sm text-muted transition-colors hover:border-border-strong hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 md:flex xl:w-52"
          >
            <span className="flex min-w-0 items-center gap-2">
              <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Find a tool…</span>
            </span>
            <kbd className="kbd shrink-0">{shortcut}</kbd>
          </button>

          <button
            type="button"
            onClick={openSearch}
            aria-label="Search tools"
            className={buttonVariants({ variant: "ghost", size: "icon", className: "md:hidden" })}
          >
            <Search className="h-[17px] w-[17px]" aria-hidden="true" />
          </button>

          <ThemeToggle />

          <a
            href={siteConfig.github}
            target="_blank"
            rel="noreferrer"
            aria-label="DevKit on GitHub"
            title="View DevKit on GitHub"
            className={buttonVariants({ variant: "ghost", size: "icon" })}
          >
            <GithubIcon className="h-[17px] w-[17px]" />
          </a>
        </div>
      </div>
    </header>
  );
}
