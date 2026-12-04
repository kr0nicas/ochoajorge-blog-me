"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface Heading {
    id: string;
    text: string;
    level: number; // 2 | 3 | 4
}

interface TableOfContentsProps {
    lang?: string;
    variant?: "sidebar" | "mobile";
}

export function TableOfContents({ lang = "es", variant = "sidebar" }: TableOfContentsProps) {
    const isSpanish = lang === "es";
    const [headings, setHeadings] = useState<Heading[]>([]);
    const [activeId, setActiveId] = useState<string>("");

    useEffect(() => {
        const article = document.getElementById("article-content");
        if (!article) return;

        const nodes = article.querySelectorAll<HTMLHeadingElement>(
            "h2[id], h3[id], h4[id]"
        );

        const parsed = Array.from(nodes).map((el) => ({
            id: el.id,
            text: el.textContent?.replace(/#/g, "").trim() ?? "",
            level: parseInt(el.tagName[1], 10),
        }));

        // Defer update to avoid synchronous setState in effect body.
        const rafId = window.requestAnimationFrame(() => setHeadings(parsed));
        return () => window.cancelAnimationFrame(rafId);
    }, []);

    // Active heading = the last one whose top has crossed below the sticky
    // header. Computed on scroll (rAF-throttled) so it is right in both
    // directions and when several headings fit on screen at once.
    useEffect(() => {
        if (headings.length === 0) return;
        const elements = headings
            .map(({ id }) => document.getElementById(id))
            .filter((el): el is HTMLElement => !!el);
        let frame = 0;
        const update = () => {
            frame = 0;
            let current = elements[0]?.id ?? "";
            for (const el of elements) {
                if (el.getBoundingClientRect().top <= 120) current = el.id;
                else break;
            }
            setActiveId(current);
        };
        const onScroll = () => {
            if (!frame) frame = window.requestAnimationFrame(update);
        };
        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", onScroll);
            if (frame) window.cancelAnimationFrame(frame);
        };
    }, [headings]);

    // Keep the active entry visible inside a long sidebar list.
    const listRef = useRef<HTMLOListElement>(null);
    useEffect(() => {
        if (variant !== "sidebar" || !activeId) return;
        const link = listRef.current?.querySelector<HTMLElement>(`[data-toc-id="${CSS.escape(activeId)}"]`);
        link?.scrollIntoView({ block: "nearest" });
    }, [activeId, variant]);

    // The h2 that contains the active h3/h4 stays marked as the current section.
    const activeIndex = headings.findIndex((h) => h.id === activeId);
    const activeSectionId =
        activeIndex >= 0 ? [...headings.slice(0, activeIndex + 1)].reverse().find((h) => h.level === 2)?.id : undefined;
    const progress = headings.length > 1 && activeIndex >= 0 ? Math.round(((activeIndex + 1) / headings.length) * 100) : 0;

    if (headings.length < 2) return null;

    const list = (
        <ol ref={listRef} className="space-y-0.5 border-l border-[var(--border)] text-sm">
            {headings.map(({ id, text, level }) => {
                const isActive = activeId === id;
                const isSection = !isActive && activeSectionId === id;
                return (
                <li key={id}>
                    <a
                        href={`#${id}`}
                        data-toc-id={id}
                        aria-current={isActive ? "location" : undefined}
                        title={text}
                        onClick={(e) => {
                            e.preventDefault();
                            const target = document.getElementById(id);
                            target?.scrollIntoView({ behavior: "smooth" });
                            history.replaceState(null, "", `#${id}`);
                        }}
                        className={cn(
                            "-ml-px block truncate border-l-2 py-1 pr-1 transition-colors duration-150 no-underline",
                            level === 2 && "pl-3",
                            level === 3 && "pl-6",
                            level === 4 && "pl-9",
                            isActive
                                ? "border-[var(--brand)] text-[var(--brand-light)] font-medium"
                                : isSection
                                  ? "border-transparent text-[var(--text-primary)]"
                                  : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                        )}
                    >
                        {text}
                    </a>
                </li>
                );
            })}
        </ol>
    );

    if (variant === "mobile") {
        return (
            <details className="card mb-8 p-4 xl:hidden">
                <summary className="cursor-pointer select-none text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                    {isSpanish ? "En esta página" : "On this page"}
                </summary>
                <nav
                    aria-label={isSpanish ? "Tabla de contenidos" : "Table of contents"}
                    className="mt-4"
                >
                    {list}
                </nav>
            </details>
        );
    }

    return (
        <nav
            aria-label={isSpanish ? "Tabla de contenidos" : "Table of contents"}
            className="card hidden max-h-[calc(100vh-8rem)] overflow-y-auto p-5 xl:block"
        >
            <div className="mb-4 flex items-baseline justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                    {isSpanish ? "En esta página" : "On this page"}
                </p>
                <span className="font-mono text-xs text-[var(--text-muted)]" aria-hidden="true">
                    {progress}%
                </span>
            </div>
            {list}
        </nav>
    );
}
