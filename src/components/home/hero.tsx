import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GithubIcon } from "@/components/github-icon";
import { QuickJson } from "@/components/home/quick-json";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";
import { tools } from "@/lib/tools";

export function Hero() {
  return (
    <section className="border-b border-border">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:px-8 lg:pb-24 lg:pt-20">
        <div>
          <h1 className="text-[2.4rem] font-semibold leading-[1.06] tracking-[-0.035em] text-foreground sm:text-[3.3rem] lg:text-[3.7rem]">
            Twenty tools.
            <br />
            Nothing leaves your browser.
          </h1>

          <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-muted">
            Format JSON, test a regex, generate a QR code, compare two texts, hash a string, and 15
            more jobs that come up every day. Open a tool, paste your input, and copy the result.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href="#tools" className={buttonVariants({ variant: "primary", size: "lg" })}>
              Browse the {tools.length} tools
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href={siteConfig.github}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "secondary", size: "lg" })}
            >
              <GithubIcon className="h-4 w-4" />
              Source on GitHub
            </a>
          </div>

          <p className="mt-6 text-sm leading-relaxed text-muted">
            Free and open source under the MIT license. No account and no upload step.
          </p>
        </div>

        <QuickJson />
      </div>
    </section>
  );
}
