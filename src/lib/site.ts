import { tools } from "./tools";

const toolCount = tools.length;

export const siteConfig = {
  name: "DevKit",
  title: `DevKit — ${toolCount} free developer tools that run in your browser`,
  description: `A fast, private, open-source collection of ${toolCount} developer tools. Format JSON, compare text, convert colors, test regex, generate UUIDs and QR codes, hash text, decode JWTs, and more. No sign-up.`,
  shortDescription: `${toolCount} free developer tools. No sign-up. Everything runs in your browser.`,
  github: "https://github.com/fakten60-svg/OpenKit",
  githubIssues: "https://github.com/fakten60-svg/OpenKit/issues",
  githubNewIssue: "https://github.com/fakten60-svg/OpenKit/issues/new/choose",
  license: "MIT",
} as const;
