export function ToolTips({ tips }: { tips: string[] }) {
  return (
    <section className="mt-12" aria-labelledby="good-to-know">
      <h2 id="good-to-know" className="text-base font-semibold text-foreground">
        Good to know
      </h2>
      <ul className="mt-3 divide-y divide-border border-y border-border">
        {tips.map((tip) => (
          <li key={tip} className="flex gap-3 py-3 text-sm leading-relaxed text-muted">
            <span
              aria-hidden="true"
              className="mt-[0.55rem] h-1 w-1 shrink-0 rounded-full bg-accent"
            />
            {tip}
          </li>
        ))}
      </ul>
    </section>
  );
}
