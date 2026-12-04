"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Search as SearchIcon, X, Loader2, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { cn, formatDate } from "@/lib/utils";

interface SearchResult {
    slug: string;
    title: string;
    description: string;
    keyPoint?: string;
    series?: string;
    date: string;
    readingTime?: number;
}

interface SearchProps {
    dict: {
        search: string;
    };
}

export function Search({ dict }: SearchProps) {
    const pathname = usePathname();
    // Extract lang from pathname: /es/blog/... -> es
    const lang = pathname.split('/')[1] || 'es';

    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<SearchResult[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();

    const toggleSearch = useCallback(() => {
        setIsOpen((prev) => !prev);
        if (!isOpen) {
            setQuery("");
            setSelectedIndex(0);
        }
    }, [isOpen]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "k") {
                e.preventDefault();
                toggleSearch();
            }
            if (e.key === "Escape") {
                setIsOpen(false);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [toggleSearch]);

    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 50);
        }
    }, [isOpen]);

    // Server-side hybrid search (BM25 + embeddings, see /api/posts/search),
    // debounced so typing does not fire a request per keystroke.
    useEffect(() => {
        const q = query.trim();
        if (q.length < 2) {
            const id = window.requestAnimationFrame(() => setResults([]));
            return () => window.cancelAnimationFrame(id);
        }
        const controller = new AbortController();
        const timer = window.setTimeout(async () => {
            setIsLoading(true);
            try {
                const res = await fetch(`/api/posts/search?lang=${lang}&q=${encodeURIComponent(q)}`, {
                    signal: controller.signal,
                });
                const data = (await res.json()) as { results: SearchResult[] };
                setResults(data.results);
                setSelectedIndex(0);
            } catch (error) {
                if ((error as Error).name !== "AbortError") console.error("Search failed:", error);
            } finally {
                if (!controller.signal.aborted) setIsLoading(false);
            }
        }, 220);
        return () => {
            controller.abort();
            window.clearTimeout(timer);
        };
    }, [query, lang]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setSelectedIndex(prev => (prev + 1) % (results.length || 1));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setSelectedIndex(prev => (prev - 1 + results.length) % (results.length || 1));
        } else if (e.key === "Enter") {
            if (results[selectedIndex]) {
                router.push(`/${lang}/blog/${results[selectedIndex].slug}`);
                setIsOpen(false);
            }
        }
    };

    const isSpanish = lang === "es";

    return (
        <>
            <button
                onClick={toggleSearch}
                className="group flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)]/50 px-3 py-1.5 text-xs text-[var(--text-muted)] transition-all duration-200 hover:border-[var(--brand)] hover:bg-[var(--brand)]/5"
                aria-label={isSpanish ? "Buscar posts" : "Search posts"}
            >
                <SearchIcon className="h-3.5 w-3.5 transition-colors group-hover:text-[var(--brand-light)]" />
                <span className="hidden sm:inline">{dict.search}</span>
                <kbd className="hidden rounded bg-[var(--border-strong)] px-1.5 py-0.5 font-sans text-[10px] font-bold sm:inline group-hover:bg-[var(--brand)]/10 group-hover:text-[var(--brand-light)]">
                    ⌘K
                </kbd>
            </button>

            {isOpen && (
                    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]">
                        <div onClick={() => setIsOpen(false)} className="anim-fade-in fixed inset-0 bg-black/60 backdrop-blur-sm" />

                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-label={isSpanish ? "Buscar en el blog" : "Search the blog"}
                            className="anim-pop-in relative w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-lg)]">
                            <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-4">
                                {isLoading ? (
                                    <Loader2 className="h-5 w-5 animate-spin text-[var(--brand-light)]" />
                                ) : (
                                    <SearchIcon className="h-5 w-5 text-[var(--brand-light)]" />
                                )}
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder={isSpanish ? "Pregunta lo que buscas: cómo controlo costos de agentes…" : "Ask what you need: how do I control agent costs…"}
                                    aria-label={isSpanish ? "Buscar en el blog" : "Search the blog"}
                                    className="flex-1 bg-transparent text-lg text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                                />
                                <button
                                    onClick={() => setIsOpen(false)}
                                    aria-label={isSpanish ? "Cerrar búsqueda" : "Close search"}
                                    className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>

                            <div className="max-h-[60vh] overflow-y-auto">
                                {query.trim().length >= 2 && results.length > 0 ? (
                                    <ul className="p-2 space-y-1">
                                        {results.map((result, i) => (
                                            <li key={result.slug}>
                                                <Link
                                                    href={`/${lang}/blog/${result.slug}`}
                                                    onClick={() => setIsOpen(false)}
                                                    className={cn(
                                                        "group flex flex-col rounded-xl px-4 py-3 transition-colors",
                                                        i === selectedIndex
                                                            ? "bg-[var(--brand)]/10"
                                                            : "hover:bg-[var(--bg-elevated)]"
                                                    )}
                                                >
                                                    <div className="flex items-center justify-between gap-4">
                                                        <h4 className={cn(
                                                            "font-medium transition-colors",
                                                            i === selectedIndex ? "text-[var(--brand-light)]" : "text-[var(--text-primary)]"
                                                        )}>
                                                            {result.title}
                                                        </h4>
                                                        <ArrowRight className={cn(
                                                            "h-4 w-4 transition-all",
                                                            i === selectedIndex ? "translate-x-0 opacity-100 text-[var(--brand-light)]" : "-translate-x-2 opacity-0"
                                                        )} />
                                                    </div>
                                                    <p className="mt-1 line-clamp-2 text-xs text-[var(--text-muted)]">
                                                        {result.keyPoint ?? result.description}
                                                    </p>
                                                    <div className="mt-2 flex items-center gap-3 text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)]">
                                                        <span>{formatDate(result.date, lang)}</span>
                                                        {result.readingTime && <span>{result.readingTime} min</span>}
                                                        {result.series && (
                                                            <span className="flex items-center gap-1">
                                                                <span className="h-1 w-1 rounded-full bg-[var(--border)]" />
                                                                {isSpanish ? "Serie" : "Series"}: {result.series}
                                                            </span>
                                                        )}
                                                    </div>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                ) : query.trim().length >= 2 && !isLoading ? (
                                    <div className="flex flex-col items-center justify-center py-12 text-center">
                                        <p className="text-[var(--text-secondary)]">
                                            {isSpanish ? `Sin resultados para "${query}"` : `No results found for "${query}"`}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="p-6 text-center">
                                        <p className="text-sm text-[var(--text-muted)]">
                                            {isSpanish
                                                ? "Busca por tema o por pregunta; no hace falta usar las palabras exactas del artículo."
                                                : "Search by topic or by question; you do not need the article's exact words."}
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center justify-between border-t border-[var(--border)] px-4 py-2 text-[10px] text-[var(--text-muted)]">
                                <div className="flex gap-4">
                                    <span className="flex items-center gap-1.5">
                                        <kbd className="rounded border border-[var(--border-strong)] px-1 py-0.5 leading-none bg-[var(--bg-elevated)]">↑↓</kbd>
                                        {isSpanish ? "navegar" : "to navigate"}
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <kbd className="rounded border border-[var(--border-strong)] px-1 py-0.5 leading-none bg-[var(--bg-elevated)]">Enter</kbd>
                                        {isSpanish ? "seleccionar" : "to select"}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
        </>
    );
}
