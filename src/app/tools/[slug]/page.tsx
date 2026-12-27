import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { RelatedTools } from "@/components/tools/related-tools";
import { ToolLoader } from "@/components/tools/tool-loader";
import { ToolTips } from "@/components/tools/tool-tips";
import { getRelatedTools, getToolBySlug, tools } from "@/lib/tools";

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

  const related = getRelatedTools(tool.slug, 3);

  return (
    <div data-tone={tool.category}>
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted">
          <Link
            href="/#tools"
            className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Tools
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-muted/60" aria-hidden="true" />
          <span aria-current="page" className="text-foreground">
            {tool.name}
          </span>
        </nav>

        <header className="mt-5 border-b border-border pb-8">
          <h1 className="text-[2rem] font-semibold leading-tight tracking-[-0.03em] text-foreground sm:text-[2.6rem]">
            {tool.name}
          </h1>
          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-muted sm:text-base">
            {tool.description}
          </p>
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
