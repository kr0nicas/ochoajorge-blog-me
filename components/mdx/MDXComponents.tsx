import { Children, cloneElement, isValidElement, type ReactElement } from "react";
import { CircleCheck, Info, Lightbulb, OctagonAlert, Sparkles, TriangleAlert, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/* ══════════════════════════════════════════════════════════════
   <Callout /> — Highlight note/tip/warning/danger in MDX posts

   Usage:
   <Callout type="tip">
     This is a useful tip about something.
   </Callout>
   ══════════════════════════════════════════════════════════════ */

type CalloutType = "note" | "tip" | "warning" | "danger" | "success" | "info";

const calloutConfig: Record<CalloutType, { icon: LucideIcon; label: string; bg: string; border: string; text: string }> = {
    note: {
        icon: Lightbulb,
        label: "Nota",
        bg: "rgba(var(--brand-rgb), 0.07)",
        border: "rgba(var(--brand-rgb), 0.25)",
        text: "var(--brand-light)",
    },
    info: {
        icon: Info,
        label: "Información",
        bg: "rgba(59, 130, 246, 0.07)",
        border: "rgba(59, 130, 246, 0.25)",
        text: "var(--callout-info)",
    },
    tip: {
        icon: Sparkles,
        label: "Tip",
        bg: "rgba(16, 185, 129, 0.07)",
        border: "rgba(16, 185, 129, 0.25)",
        text: "var(--callout-tip)",
    },
    warning: {
        icon: TriangleAlert,
        label: "Atención",
        bg: "rgba(245, 158, 11, 0.07)",
        border: "rgba(245, 158, 11, 0.25)",
        text: "var(--callout-warning)",
    },
    danger: {
        icon: OctagonAlert,
        label: "Peligro",
        bg: "rgba(239, 68, 68, 0.07)",
        border: "rgba(239, 68, 68, 0.25)",
        text: "var(--callout-danger)",
    },
    success: {
        icon: CircleCheck,
        label: "Excelente",
        bg: "rgba(34, 197, 94, 0.07)",
        border: "rgba(34, 197, 94, 0.25)",
        text: "var(--callout-success)",
    },
};

export function Callout({
    type = "note",
    title,
    children,
}: {
    type?: CalloutType;
    title?: string;
    children: React.ReactNode;
}) {
    const config = calloutConfig[type];
    const Icon = config.icon;

    return (
        <div
            className="not-prose my-6 rounded-xl p-4 text-sm leading-relaxed"
            style={{
                background: config.bg,
                border: `1px solid ${config.border}`,
            }}
        >
            <div className="mb-2 flex items-center gap-2 font-semibold" style={{ color: config.text }}>
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{title ?? config.label}</span>
            </div>
            <div className="text-[var(--text-secondary)]">{children}</div>
        </div>
    );
}

/* ══════════════════════════════════════════════════════════════
   <ComparisonTable /> — Side-by-side technical comparison

   Usage:
   <ComparisonTable
     headers={["Hexagonal", "Simple MVC"]}
     rows={[
       ["Testable sin DB", "Tests lentos"],
       ["Más archivos", "Menos código inicial"],
     ]}
   />
   ══════════════════════════════════════════════════════════════ */

export function ComparisonTable({
    headers = "",
    rows = "",
    highlight = 0,
}: {
    headers?: string;
    rows?: string;
    highlight?: number; // index of the "winning" column
}) {
    // Parse JSON strings to arrays
    const parsedHeaders = headers ? JSON.parse(headers) : [];
    const parsedRows = rows ? JSON.parse(rows) : [];

    return (
        <div className="not-prose my-6 overflow-x-auto rounded-xl border border-[var(--border)]">
            <table className="w-full text-sm">
                <thead>
                    <tr className="border-b border-[var(--border)] bg-[var(--bg-elevated)]">
                        {parsedHeaders.map((h: string, i: number) => (
                            <th
                                key={i}
                                className={cn(
                                    "px-4 py-3 text-left font-semibold",
                                    i === highlight
                                        ? "text-[var(--brand-light)]"
                                        : "text-[var(--text-primary)]"
                                )}
                            >
                                {i === highlight && (
                                    <span className="mr-1.5 rounded-full bg-[var(--brand)] px-1.5 py-px text-[9px] font-bold text-[var(--text-on-brand)]">
                                        ✓
                                    </span>
                                )}
                                {h}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {parsedRows.map((row: string[], ri: number) => (
                        <tr
                            key={ri}
                            className="border-b border-[var(--border)] last:border-0 transition-colors hover:bg-[var(--bg-elevated)]"
                        >
                            {row.map((cell: string, ci: number) => (
                                <td
                                    key={ci}
                                    className={cn(
                                        "px-4 py-2.5 text-[var(--text-secondary)]",
                                        ci === highlight && "font-medium text-[var(--text-primary)]"
                                    )}
                                >
                                    {cell}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

/* ══════════════════════════════════════════════════════════════
   <Step /> and <Steps /> — Numbered step-by-step guide

   Usage:
   <Steps>
     <Step title="Instala las dependencias">
       Run `npm install fastapi uvicorn`
     </Step>
     <Step title="Crea tu primer endpoint">
       ...
     </Step>
   </Steps>
   ══════════════════════════════════════════════════════════════ */

export function Steps({ children }: { children: React.ReactNode }) {
    const childrenWithIndex = Children.map(children, (child, index) => {
        if (!isValidElement(child)) return child;
        return cloneElement(child as ReactElement<{ index?: number }>, {
            index: index + 1,
        });
    });

    return (
        <div className="not-prose my-6 space-y-4">
            {childrenWithIndex}
        </div>
    );
}

export function Step({
    title,
    children,
    index,
}: {
    title: string;
    children: React.ReactNode;
    index?: number;
}) {
    const num = index ?? 0;

    return (
        <div className="flex gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-xs font-bold text-[var(--text-on-brand)] shadow-[var(--shadow-brand-sm)]">
                {num}
            </div>
            <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-semibold text-[var(--text-primary)]">{title}</p>
                <div className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {children}
                </div>
            </div>
        </div>
    );
}

// Interactive (client) component, re-exported so MDX keeps a single import.
export { CodeComparison } from "./CodeComparison";
