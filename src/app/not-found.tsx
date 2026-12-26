import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { tools } from "@/lib/tools";

export default function NotFound() {
  return (
    <div className="relative overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="hero-grid absolute inset-0" />
        <div className="absolute left-1/2 top-[-180px] h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-accent opacity-[0.1] blur-[110px]" />
      </div>

      <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6 sm:py-32">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0b110e] p-2 text-left shadow-[0_30px_70px_-30px_rgba(5,18,11,0.6)]">
          <div className="flex items-center gap-1.5 px-3 py-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/85" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/85" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/85" />
            <span className="ml-2 font-mono text-[10px] text-white/35">devkit — zsh</span>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-[#070c0a] p-4 font-mono text-[12.5px] leading-relaxed sm:text-[13px]">
            <p className="text-[#dfeae3]">
              <span className="text-[#b6f36b]">$</span> devkit find this-page
            </p>
            <p className="mt-1.5 text-[#ff9a91]">Error 404: command not found.</p>
            <p className="mt-1.5 text-white/45">
              The tool or page you asked for does not exist.
              <span className="ml-1 inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse bg-[#b6f36b]/80" />
            </p>
          </div>
        </div>

        <p className="mt-10 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
          404 error
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-foreground sm:text-4xl">
          This page is not in the toolkit.
        </h1>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted">
          The link may be old or mistyped. Head back home to browse all {tools.length} tools.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link href="/" className={buttonVariants({ variant: "primary", size: "md" })}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to home
          </Link>
          <Link href="/#tools" className={buttonVariants({ variant: "secondary", size: "md" })}>
            <Compass className="h-4 w-4" aria-hidden="true" />
            Explore tools
          </Link>
        </div>
      </div>
    </div>
  );
}
