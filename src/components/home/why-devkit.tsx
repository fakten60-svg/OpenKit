import { ArrowRight, ArrowUpRight, Clipboard, Copy, Lock } from "lucide-react";
import { GithubIcon } from "@/components/github-icon";
import { siteConfig } from "@/lib/site";

const STEPS = [
  {
    number: "01",
    title: "Paste or type",
    description: "Your input stays on this device.",
    icon: Clipboard,
  },
  {
    number: "02",
    title: "Runs locally",
    description: "The tool works inside your browser tab.",
    icon: Lock,
    highlight: true,
  },
  {
    number: "03",
    title: "Copy the result",
    description: "Nothing is saved or sent anywhere.",
    icon: Copy,
  },
];

export function WhyDevKit() {
  return (
    <section id="why" className="relative scroll-mt-16 overflow-hidden border-t border-border/70 bg-surface/40 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
            Why DevKit
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-foreground sm:text-[2.35rem] sm:leading-[1.1]">
            Built for focus, not for sign-ups.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted sm:text-base">
            The best developer tools are fast, quiet, and there when you need them. DevKit is built on
            three simple ideas.
          </p>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          <article className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8 lg:col-span-2">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-accent opacity-[0.08] blur-3xl"
            />
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-accent/20 bg-accent-soft text-accent">
                <Lock className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-muted">
                Private by default
              </span>
            </div>

            <h3 className="mt-5 max-w-md text-[1.55rem] font-semibold leading-tight tracking-[-0.03em] text-foreground sm:text-[1.75rem]">
              Your data stays in your browser.
            </h3>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
              Every tool runs locally on your device. There is no upload step, no server to trust, and
              no history to leak. Paste, transform, copy, and close the tab.
            </p>

            <div className="mt-auto grid items-stretch gap-2.5 pt-8 sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:items-center">
              {STEPS.map((step, index) => (
                <div key={step.number} className="contents">
                  <div
                    className={
                      step.highlight
                        ? "rounded-xl border border-transparent bg-foreground p-4 text-background shadow-sm"
                        : "rounded-xl border border-border bg-surface-2/60 p-4"
                    }
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={
                          step.highlight
                            ? "font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-background/60"
                            : "font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted"
                        }
                      >
                        Step {step.number}
                      </span>
                      <step.icon
                        className={step.highlight ? "h-4 w-4 text-background/70" : "h-4 w-4 text-muted"}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-2.5 text-sm font-semibold tracking-[-0.01em]">{step.title}</p>
                    <p
                      className={
                        step.highlight
                          ? "mt-1 text-xs leading-relaxed text-background/65"
                          : "mt-1 text-xs leading-relaxed text-muted"
                      }
                    >
                      {step.description}
                    </p>
                  </div>
                  {index < STEPS.length - 1 && (
                    <ArrowRight
                      className="mx-auto hidden h-4 w-4 shrink-0 text-muted/50 sm:block"
                      aria-hidden="true"
                    />
                  )}
                </div>
              ))}
            </div>
          </article>

          <div className="grid gap-5">
            <article className="flex flex-col rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] sm:p-7">
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-muted">
                  No accounts
                </span>
                <span className="font-mono text-4xl font-semibold leading-none tracking-[-0.05em] text-accent">
                  0
                </span>
              </div>
              <h3 className="mt-4 text-lg font-semibold tracking-[-0.02em] text-foreground">
                Zero friction. Zero walls.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                No sign-up, no email, no trial countdown. Open a tool and start typing. Your work is one
                tab away, every time.
              </p>
            </article>

            <article className="flex flex-1 flex-col rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-surface-2 text-foreground">
                  <GithubIcon className="h-[18px] w-[18px]" />
                </span>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-muted">
                  Open source
                </span>
              </div>
              <h3 className="mt-5 text-lg font-semibold tracking-[-0.02em] text-foreground">
                Free forever. Yours to improve.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                DevKit is MIT licensed. Read the code, self-host it, or open a pull request to add the
                tool you keep wishing for.
              </p>
              <a
                href={siteConfig.github}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-sm text-sm font-medium text-foreground underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Star on GitHub
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
