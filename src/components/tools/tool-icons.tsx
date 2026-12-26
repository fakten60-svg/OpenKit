import {
  Binary,
  Braces,
  CaseSensitive,
  Clock,
  Code,
  CodeXml,
  FileCode,
  FileDiff,
  FileText,
  Fingerprint,
  Hash,
  KeyRound,
  Link,
  Paintbrush,
  Palette,
  QrCode,
  Regex,
  ShieldCheck,
  Terminal,
  Type,
  type LucideIcon,
} from "lucide-react";
import type { ToolIconName } from "@/lib/tools";

const ICONS: Record<ToolIconName, LucideIcon> = {
  braces: Braces,
  "shield-check": ShieldCheck,
  fingerprint: Fingerprint,
  binary: Binary,
  "qr-code": QrCode,
  regex: Regex,
  "file-text": FileText,
  code: Code,
  paintbrush: Paintbrush,
  "file-code": FileCode,
  "key-round": KeyRound,
  clock: Clock,
  link: Link,
  type: Type,
  hash: Hash,
  "case-sensitive": CaseSensitive,
  "file-diff": FileDiff,
  palette: Palette,
  terminal: Terminal,
  "code-xml": CodeXml,
};

export function ToolIcon({ name, className }: { name: ToolIconName; className?: string }) {
  const Icon = ICONS[name];
  return <Icon className={className} strokeWidth={1.85} aria-hidden="true" />;
}
