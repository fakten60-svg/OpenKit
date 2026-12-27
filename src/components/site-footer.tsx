import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/logo";
import { siteConfig } from "@/lib/site";

const POPULAR_TOOLS = [
  { slug: "json-formatter", name: "JSON Formatter" },
  { slug: "base64-encoder-decoder", name: "Base64 Encoder / Decoder" },
  { slug: "qr-code-generator", name: "QR Code Generator" },
  { slug: "regex-tester", name: "Regex Tester" },
  { slug: "hash-generator", name: "Hash Generator" },
];

const PROJECT_LINKS = [
  { href: siteConfig.github, label: "GitHub repository", external: true },
  { href: `${siteConfig.github}/blob/main/CONTRIBUTING.md`, label: "Contributing guide", external: true },
  { href: `${siteConfig.github}/blob/main/SECURITY.md`, label: "Security policy", external: true },
  { href: siteConfig.githubNewIssue, label: "Report an issue", external: true },
  { href: `${siteConfig.github}/blob/main/LICENSE`, label: "MIT License", external: true },
];

const linkClass =
  "inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 rounded-sm";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              {siteConfig.shortDescription}
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 font-mono text-[10.5px] tracking-wide text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
              No cookies · No trackers
            </p>
          </div>

          <div>
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              Popular tools
            </h2>
            <ul className="mt-4 space-y-2.5">
              {POPULAR_TOOLS.map((tool) => (
                <li key={tool.slug}>
                  <Link href={`/tools/${tool.slug}`} className={linkClass}>
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              Project
            </h2>
            <ul className="mt-4 space-y-2.5">
              {PROJECT_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noreferrer" : undefined}
                    className={linkClass}
                  >
                    {link.label}
                    {link.external && <ArrowUpRight className="h-3 w-3" aria-hidden="true" />}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} DevKit contributors. Released under the MIT License.</p>
          <p className="font-mono text-[11px]">Built for developers, everywhere.</p>
        </div>
      </div>
    </footer>
  );
}
