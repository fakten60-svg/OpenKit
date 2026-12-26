import Link from "next/link";
import { ArrowDown, Check } from "lucide-react";
import { GithubIcon } from "@/components/github-icon";
import { HeroArt } from "@/components/home/hero-art";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";
import { tools } from "@/lib/tools";

const TRUST_POINTS = ["No account needed", "Data stays on your device", "MIT licensed"];

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="hero-grid absolute inset-0" />
        <div className="absolute -top-44 right-[-12%] h-[500px] w-[500px] rounded-full bg-accent opacity-[0.11] blur-[120px] dark:opacity-[0.15]" />
        <div className="absolute bottom-[-260px] left-[-12%] h-[440px] w-[440px] rounded-full bg-sky-400 opacity-[0.07] blur-[130px] dark:opacity-[0.08]" />
      </div>

      <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 pt-12 sm:px-6 sm:pb-24 sm:pt-16 lg:grid-cols-[1.03fr_0.97fr] lg:gap-12 lg:px-8 lg:pb-28 lg:pt-24">
        <div className="relative z-10">
          <div className="animate-rise inline-flex items-center gap-2.5 rounded-full border border-border bg-surface/75 px-3.5 py-1.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.13em] text-muted shadow-[0_1px_2px_rgba(0,0,0,0.03)] backdrop-blur">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            {tools.length} free tools <span className="text-border-strong">/</span> Open source
          </div>

          <h1
            className="animate-rise mt-6 text-[2.7rem] font-semibold leading-[1.03] tracking-[-0.045em] text-foreground sm:text-6xl lg:text-[4.15rem]"
            style={{ animationDelay: "70ms" }}
          >
            Less busywork.
            <br />
            More{" "}
            <span className="relative inline-block whitespace-nowrap">
              building
              <span
                aria-hidden="true"
                className="absolute -bottom-1 left-0 h-[0.15em] w-full rounded-full bg-accent sm:-bottom-1.5"
              />
            </span>
            .
          </h1>

          <p
            className="animate-rise mt-7 max-w-xl text-[16px] leading-relaxed text-muted sm:text-[17.5px]"
            style={{ animationDelay: "140ms" }}
          >
            DevKit gives you {tools.length} everyday developer tools in one clean, fast workspace.
            Format, convert, generate, and check — all inside your browser. No sign-up, no uploads,
            no limits.
          </p>

          <div
            className="animate-rise mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
            style={{ animationDelay: "210ms" }}
          >
            <Link href="#tools" className={buttonVariants({ variant: "primary", size: "lg" })}>
              Explore the toolkit
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href={siteConfig.github}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "secondary", size: "lg" })}
            >
              <GithubIcon className="h-4 w-4" />
              View on GitHub
            </a>
          </div>

          <ul
            className="animate-rise mt-9 flex flex-wrap gap-x-5 gap-y-2.5 text-[13px] text-muted"
            style={{ animationDelay: "280ms" }}
          >
            {TRUST_POINTS.map((point) => (
              <li key={point} className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-accent" strokeWidth={2.6} aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="animate-rise relative" style={{ animationDelay: "200ms" }}>
          <HeroArt />
        </div>
      </div>
    </section>
  );
}
