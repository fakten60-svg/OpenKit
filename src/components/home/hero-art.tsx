import { Fingerprint, Hash } from "lucide-react";
import { tools } from "@/lib/tools";

const P = "text-[#809489]";
const KEY = "text-[#8ecbff]";
const STR = "text-[#b9f26d]";
const NUM = "text-[#ffc97a]";
const NULL = "text-[#f6a8c8]";

export function HeroArt() {
  return (
    <div className="relative mx-auto w-full max-w-[540px] lg:max-w-none" aria-hidden="true">
      <div className="absolute -inset-10 -z-10 rounded-[3rem] bg-[radial-gradient(closest-side,rgba(182,243,107,0.18),transparent)] blur-2xl" />

      <div className="relative rounded-2xl border border-white/10 bg-[#0b110e] p-2 shadow-[0_38px_90px_-32px_rgba(5,18,11,0.65)] ring-1 ring-black/5">
        <div className="flex items-center justify-between gap-3 px-2.5 py-2.5 sm:px-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/85" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/85" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/85" />
          </div>
          <div className="flex items-center gap-2 rounded-md border border-white/[0.07] bg-white/[0.04] px-2.5 py-1 font-mono text-[10.5px] text-white/55">
            <span className="h-1.5 w-1.5 rounded-[2px] bg-[#8ecbff]/80" />
            payload.json
          </div>
          <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#b6f36b]/85">
            <span className="h-1.5 w-1.5 rounded-full bg-[#b6f36b] shadow-[0_0_8px_rgba(182,243,107,0.9)]" />
            Local
          </span>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-white/[0.06] bg-[#070c0a]">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
          <pre className="scroll-slim overflow-x-auto p-4 font-mono text-[12px] leading-[1.95] text-[#dfeae3] sm:p-5 sm:text-[13px]">
            <code>
              <span className={P}>{"{"}</span>
              {"\n"}
              {"  "}
              <span className={KEY}>&quot;project&quot;</span>
              <span className={P}>: </span>
              <span className={STR}>&quot;DevKit&quot;</span>
              <span className={P}>,</span>
              {"\n"}
              {"  "}
              <span className={KEY}>&quot;private&quot;</span>
              <span className={P}>: </span>
              <span className={NUM}>true</span>
              <span className={P}>,</span>
              {"\n"}
              {"  "}
              <span className={KEY}>&quot;tools&quot;</span>
              <span className={P}>: </span>
              <span className={NUM}>{tools.length}</span>
              <span className={P}>,</span>
              {"\n"}
              {"  "}
              <span className={KEY}>&quot;signup&quot;</span>
              <span className={P}>: </span>
              <span className={NULL}>null</span>
              <span className={P}>,</span>
              {"\n"}
              {"  "}
              <span className={KEY}>&quot;works&quot;</span>
              <span className={P}>: [</span>
              <span className={STR}>&quot;json&quot;</span>
              <span className={P}>, </span>
              <span className={STR}>&quot;regex&quot;</span>
              <span className={P}>, </span>
              <span className={STR}>&quot;qr&quot;</span>
              <span className={P}>],</span>
              {"\n"}
              {"  "}
              <span className={KEY}>&quot;runsLocally&quot;</span>
              <span className={P}>: </span>
              <span className={NUM}>true</span>
              {"\n"}
              <span className={P}>{"}"}</span>
            </code>
          </pre>
        </div>

        <div className="flex items-center justify-between gap-3 px-3 pb-1.5 pt-3 font-mono text-[10px] text-white/40">
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#b6f36b]" />
            Valid JSON · formatted in your browser
          </span>
          <span className="hidden sm:inline">0 uploads</span>
        </div>
      </div>

      <div className="absolute -bottom-12 -left-3 hidden animate-float items-center gap-3 rounded-xl border border-white/10 bg-[#0e1612]/95 px-3.5 py-3 shadow-[0_24px_50px_-18px_rgba(0,0,0,0.6)] backdrop-blur sm:flex lg:-left-7 [animation-delay:-2.5s]">
        <span className="grid h-8 w-8 place-items-center rounded-lg border border-[#b6f36b]/20 bg-[#b6f36b]/10 text-[#b6f36b]">
          <Hash className="h-4 w-4" />
        </span>
        <span>
          <span className="block font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/40">
            SHA-256
          </span>
          <span className="mt-0.5 block font-mono text-[11px] text-white/85">2cf24dba…b9824</span>
        </span>
      </div>

      <div className="absolute -right-3 -top-10 hidden animate-float items-center gap-3 rounded-xl border border-white/10 bg-[#0e1612]/95 px-3.5 py-3 shadow-[0_24px_50px_-18px_rgba(0,0,0,0.6)] backdrop-blur sm:flex lg:-right-5 [animation-delay:-0.8s]">
        <span className="grid h-8 w-8 place-items-center rounded-lg border border-[#7dd3fc]/20 bg-[#7dd3fc]/10 text-[#7dd3fc]">
          <Fingerprint className="h-4 w-4" />
        </span>
        <span>
          <span className="block font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/40">
            UUID v4
          </span>
          <span className="mt-0.5 block font-mono text-[11px] text-white/85">f47ac10b…3f9a</span>
        </span>
      </div>
    </div>
  );
}
