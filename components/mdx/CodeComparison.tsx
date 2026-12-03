"use client";

import { useState } from "react";
import { Copy, CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";

/* ══════════════════════════════════════════════════════════════
   <CodeComparison /> — Before/After tabbed code blocks

   Usage in MDX:
   <CodeComparison
     before={{
       label: "❌ Antes",
       code: `direct db call here`
     }}
     after={{
       label: "✅ Después",
       code: `clean repository pattern`
     }}
   />
   ══════════════════════════════════════════════════════════════ */

export function CodeComparison({
    before,
    after,
}: {
    before: string;
    after: string;
}) {
    const [tab, setTab] = useState<"before" | "after">("before");
    const [copied, setCopied] = useState(false);

    // Parse JSON strings
    const beforeObj = before ? JSON.parse(before) : { label: "", code: "" };
    const afterObj = after ? JSON.parse(after) : { label: "", code: "" };
    const currentCode = tab === "before" ? beforeObj.code : afterObj.code;

    const copy = () => {
        navigator.clipboard.writeText(currentCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="not-prose my-6 overflow-hidden rounded-xl border border-[var(--border)] shadow-lg">
            {/* Tabs */}
            <div className="flex items-center justify-between border-b border-[#232326] bg-[#1a1a1c] px-3 py-2">
                <div className="flex gap-1">
                    {(["before", "after"] as const).map((t) => (
                        <button
                            key={t}
                            onClick={() => setTab(t)}
                            className={cn(
                                "rounded-md px-3 py-1 text-xs font-semibold transition-all duration-150",
                                tab === t
                                    ? "bg-[var(--brand)] text-[var(--text-on-brand)]"
                                    : "text-[#a8a8a8] hover:text-[#fafafa]"
                            )}
                        >
                            {t === "before" ? beforeObj.label : afterObj.label}
                        </button>
                    ))}
                </div>
                <button
                    onClick={copy}
                    className="flex items-center gap-1 rounded-md border border-[#232326] px-2 py-1 text-[10px] text-[#a8a8a8] transition-all duration-150 hover:border-[#6b8cff] hover:text-[#6b8cff]"
                >
                        {copied ? (
                            <span key="check" className="anim-fade-in flex items-center gap-1 text-emerald-400">
                                <CheckCheck className="h-3 w-3" /> Copiado
                            </span>
                        ) : (
                            <span key="copy" className="anim-fade-in flex items-center gap-1">
                                <Copy className="h-3 w-3" /> Copiar
                            </span>
                        )}
                </button>
            </div>

            {/* Code */}
                <pre
                    key={tab}
                    className="anim-fade-in overflow-x-auto bg-[#0f0f10] p-4 text-xs leading-relaxed text-[#fafafa]"
                    style={{ fontFamily: "var(--font-mono)" }}
                >
                    <span className="font-mono whitespace-pre">{currentCode}</span>
                </pre>
        </div>
    );
}
