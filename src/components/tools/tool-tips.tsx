import { Lightbulb } from "lucide-react";

export function ToolTips({ tips }: { tips: string[] }) {
  return (
    <section className="mt-12" aria-labelledby="good-to-know">
      <h2
        id="good-to-know"
        className="flex items-center gap-2 text-sm font-semibold tracking-[-0.01em] text-foreground"
      >
        <Lightbulb className="h-4 w-4 text-accent" aria-hidden="true" />
        Good to know
      </h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {tips.map((tip, index) => (
          <div
            key={tip}
            className="flex gap-3 rounded-xl border border-border bg-surface/65 p-4"
          >
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent-soft font-mono text-[10px] font-semibold text-accent">
              {index + 1}
            </span>
            <p className="text-[13px] leading-relaxed text-muted">{tip}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
