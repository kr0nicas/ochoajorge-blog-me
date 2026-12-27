"use client";

import { Printer } from "lucide-react";
import { trackAttrs } from "@/lib/analytics-events";

export function PrintButton({ label }: { label: string }) {
    return (
        <button
            type="button"
            onClick={() => window.print()}
            {...trackAttrs("guide_download", "print_pdf")}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--brand)] print:hidden"
        >
            <Printer className="h-4 w-4" />
            {label}
        </button>
    );
}
