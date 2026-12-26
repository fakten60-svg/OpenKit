"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

function ToolSkeleton() {
  return (
    <div className="panel" role="status" aria-label="Loading tool">
      <div className="panel-head">
        <div className="h-3 w-28 animate-pulse rounded-full bg-surface-3" />
        <div className="h-8 w-28 animate-pulse rounded-lg bg-surface-3" />
      </div>
      <div className="grid gap-4 p-4 sm:p-6 lg:grid-cols-2">
        <div className="h-[320px] animate-pulse rounded-xl bg-surface-2" />
        <div className="h-[320px] animate-pulse rounded-xl bg-surface-2" />
      </div>
      <span className="sr-only">Loading tool…</span>
    </div>
  );
}

function lazyTool(loader: () => Promise<{ default: ComponentType }>) {
  return dynamic(loader, { loading: () => <ToolSkeleton /> });
}

const TOOL_COMPONENTS: Record<string, ComponentType> = {
  "json-formatter": lazyTool(() => import("./json-formatter")),
  "json-validator": lazyTool(() => import("./json-validator")),
  "uuid-generator": lazyTool(() => import("./uuid-generator")),
  "base64-encoder-decoder": lazyTool(() => import("./base64-encoder-decoder")),
  "qr-code-generator": lazyTool(() => import("./qr-code-generator")),
  "regex-tester": lazyTool(() => import("./regex-tester")),
  "markdown-preview": lazyTool(() => import("./markdown-preview")),
  "html-formatter": lazyTool(() => import("./html-formatter")),
  "css-minifier": lazyTool(() => import("./css-minifier")),
  "javascript-minifier": lazyTool(() => import("./javascript-minifier")),
  "jwt-decoder": lazyTool(() => import("./jwt-decoder")),
  "timestamp-converter": lazyTool(() => import("./timestamp-converter")),
  "url-encoder-decoder": lazyTool(() => import("./url-encoder-decoder")),
  "word-counter": lazyTool(() => import("./word-counter")),
  "hash-generator": lazyTool(() => import("./hash-generator")),
  "color-converter": lazyTool(() => import("./color-converter")),
  "text-case-converter": lazyTool(() => import("./text-case-converter")),
  "diff-checker": lazyTool(() => import("./diff-checker")),
  "html-entity-encoder-decoder": lazyTool(() => import("./html-entity-encoder-decoder")),
  "unix-permissions-converter": lazyTool(() => import("./unix-permissions-converter")),
};

export function ToolLoader({ slug }: { slug: string }) {
  const Component = TOOL_COMPONENTS[slug];
  if (!Component) return null;
  return <Component />;
}
