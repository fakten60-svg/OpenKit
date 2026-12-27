import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Lock } from "lucide-react";
import { RelatedTools } from "@/components/tools/related-tools";
import { ToolIcon } from "@/components/tools/tool-icons";
import { ToolLoader } from "@/components/tools/tool-loader";
import { ToolTips } from "@/components/tools/tool-tips";
import { getCategory, getRelatedTools, getToolBySlug, tools } from "@/lib/tools";

export const dynamicParams = false;

interface ToolPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return tools.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool) {
    return { title: "Tool not found" };
  }

  const pageTitle = `${tool.name} — free online tool`;
  return {
    title: tool.name,
    description: tool.description,
    keywords: tool.keywords,
    openGraph: {
      title: pageTitle,
      description: tool.description,
      type: "website",
    },
    twitter: {
      card: "summary",
      title: pageTitle,
      description: tool.description,
    },
  };
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool) {
    notFound();
  }

  const category = getCategory(tool.category);
  const related = getRelatedTools(tool.slug, 3);

  return (
    <div data-tone={tool.category} className="relative">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[340px] overflow-hidden">
        <div className="hero-grid absolute inset-0 opacity-70" />
        <div className="absolute -top-28 right-[8%] h-72 w-72 rounded-full bg-[var(--tone)] opacity-[0.08] blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted">
          <Link
            href="/#tools"
            className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Tools
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-muted/60" aria-hidden="true" />
          <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-foreground/70" aria-current="page">
            {tool.name}
          </span>
        </nav>

        <header className="mt-6">
          <div className="flex items-start gap-4">
            <span className="icon-tile hidden h-14 w-14 shrink-0 place-items-center rounded-2xl sm:grid">
              <ToolIcon name={tool.icon} className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em]">
                <span className="text-[var(--tone)]">{category.label}</span>
                <span className="h-1 w-1 rounded-full bg-border-strong" aria-hidden="true" />
                <span className="inline-flex items-center gap-1.5 tracking-[0.08em] text-muted">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  Runs locally in your browser
                </span>
              </div>

              <h1 className="mt-2.5 flex items-center gap-3 text-[1.9rem] font-semibold leading-tight tracking-[-0.04em] text-foreground sm:text-[2.5rem]">
                <span className="icon-tile grid h-10 w-10 shrink-0 place-items-center rounded-xl sm:hidden">
                  <ToolIcon name={tool.icon} className="h-5 w-5" />
                </span>
                {tool.name}
              </h1>

              <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-muted sm:text-base">
                {tool.description}
              </p>
            </div>
          </div>
        </header>

        <section aria-label={`${tool.name} workspace`} className="mt-8">
          <ToolLoader slug={tool.slug} />
        </section>

        <ToolTips tips={tool.tips} />
        <RelatedTools related={related} />
      </div>
    </div>
  );
}
