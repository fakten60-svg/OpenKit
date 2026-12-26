import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className, wordmark = true }: { className?: string; wordmark?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="DevKit home"
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-foreground text-background shadow-sm transition-transform duration-300 group-hover:-rotate-3">
        <svg viewBox="0 0 24 24" className="h-[21px] w-[21px]" fill="none" aria-hidden="true">
          <path
            d="M5 8.2 8.8 12 5 15.8"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11.6 15.8h6.2"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="18.2" cy="7.6" r="1.6" fill="var(--accent)" />
        </svg>
      </span>
      {wordmark && (
        <span className="text-[19px] font-semibold leading-none tracking-[-0.035em] text-foreground">
          DevKit<span className="text-accent">.</span>
        </span>
      )}
    </Link>
  );
}
