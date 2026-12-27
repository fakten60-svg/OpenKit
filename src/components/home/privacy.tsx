import { ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/lib/site";

const FACTS = [
  {
    title: "Input never goes to a server",
    body: "Each tool does its work with JavaScript in the page. The site has no upload endpoint and no database.",
  },
  {
    title: "No accounts, cookies, or analytics",
    body: "There is nothing to sign in to and no tracking script to load. Your theme choice stays in local storage on this device.",
  },
  {
    title: "You can read the code",
    body: "DevKit is MIT licensed. The logic for each tool lives in src/lib/tool-logic, with a test file beside every module.",
  },
];

export function Privacy() {
  return (
    <section id="privacy" className="scroll-mt-16 border-t border-border py-16 sm:py-20 lg:py-24">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16 lg:px-8">
        <div>
          <h2 className="text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-foreground sm:text-[2.35rem]">
            Where does your input go? Nowhere.
          </h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted sm:text-base">
            DevKit is made so private text stays private. Paste a token, a draft, or a client&apos;s
            JSON. The tool works in the tab, and the result is yours to copy.
          </p>
          <a
            href={siteConfig.github}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-accent underline decoration-1 underline-offset-4 transition-colors hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Read the source on GitHub
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <dl className="divide-y divide-border border-y border-border">
          {FACTS.map((fact) => (
            <div key={fact.title} className="grid gap-1.5 py-5 sm:grid-cols-[13rem_1fr] sm:gap-6">
              <dt className="text-sm font-semibold text-foreground">{fact.title}</dt>
              <dd className="text-sm leading-relaxed text-muted">{fact.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
