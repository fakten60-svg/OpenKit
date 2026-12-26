import {
  Binary,
  Braces,
  Clock,
  Code,
  FileCode,
  FileText,
  Fingerprint,
  Hash,
  KeyRound,
  Link,
  Paintbrush,
  QrCode,
  Regex,
  ShieldCheck,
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
};

export function ToolIcon({ name, className }: { name: ToolIconName; className?: string }) {
  const Icon = ICONS[name];
  return <Icon className={className} strokeWidth={1.85} aria-hidden="true" />;
}
