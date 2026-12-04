import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import { getSeriesBlocks, getSeriesNavigation } from "@/lib/series";
import { cn, slugify } from "@/lib/utils";

interface SeriesIndexProps {
    seriesName: string;
    currentSlug: string;
    lang: string;
}

/**
 * End-of-post series section: previous/next cards as an invitation to keep
 * reading, and the full index folded in a native <details> (no client JS),
 * grouped by the thematic blocks defined in lib/series.ts.
 */
export function SeriesIndex({ seriesName, currentSlug, lang }: SeriesIndexProps) {
    const nav = getSeriesNavigation(seriesName, currentSlug, lang);
    if (!nav) return null;

    const isSpanish = lang === "es";
    const blocks = getSeriesBlocks(seriesName, lang);
    const seriesHref = `/${lang}/series/${slugify(seriesName)}`;

    return (
        <section
            aria-labelledby="series-index-title"
            className="mt-14 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6"
            data-reader-hide
        >
            <p className="mb-1 font-mono text-sm text-[var(--brand)]">
                {isSpanish
                    ? `// parte ${nav.position} de ${nav.total}`
                    : `// part ${nav.position} of ${nav.total}`}
            </p>
            <h2 id="series-index-title" className="font-display text-xl font-bold text-[var(--text-primary)]">
                <Link href={seriesHref} className="no-underline hover:text-[var(--brand-light)]">
                    {seriesName}
                </Link>
            </h2>

            {(nav.previous || nav.next) && (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {nav.previous ? (
                        <Link
                            href={`/${lang}/blog/${nav.previous.slug}`}
                            rel="prev"
                            className="group rounded-xl border border-[var(--border)] p-4 no-underline transition-colors hover:border-[var(--border-brand)]"
                        >
                            <span className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                                {isSpanish ? "Anterior" : "Previous"}
                            </span>
                            <span className="mt-1 block text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--brand-light)]">
                                {nav.previous.title}
                            </span>
                        </Link>
                    ) : (
                        <span className="hidden sm:block" />
                    )}
                    {nav.next && (
                        <Link
                            href={`/${lang}/blog/${nav.next.slug}`}
                            rel="next"
                            className="group rounded-xl border border-[var(--border)] p-4 text-right no-underline transition-colors hover:border-[var(--border-brand)]"
                        >
                            <span className="flex items-center justify-end gap-1 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                                {isSpanish ? "Siguiente" : "Next"}
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                            <span className="mt-1 block text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--brand-light)]">
                                {nav.next.title}
                            </span>
                        </Link>
                    )}
                </div>
            )}

            <details className="group/index mt-5 border-t border-[var(--border)] pt-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-md text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--brand-light)] [&::-webkit-details-marker]:hidden">
                    {isSpanish
                        ? `Ver las ${nav.total} partes de la serie`
                        : `See all ${nav.total} parts of the series`}
                    <ChevronDown
                        className="h-4 w-4 transition-transform group-open/index:rotate-180"
                        aria-hidden="true"
                    />
                </summary>

                <div className="mt-4 space-y-5">
                    {blocks.map((block, blockIndex) => (
                        <div key={block.title || blockIndex}>
                            {block.title && (
                                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                                    {block.title}
                                </h3>
                            )}
                            <ol className="m-0 list-none space-y-1 p-0">
                                {block.posts.map((post) => {
                                    const isCurrent = post.slug === currentSlug;
                                    return (
                                        <li key={post.slug} className="m-0 p-0">
                                            <Link
                                                href={`/${lang}/blog/${post.slug}`}
                                                aria-current={isCurrent ? "page" : undefined}
                                                className={cn(
                                                    "flex gap-3 rounded-lg px-2 py-1.5 text-sm no-underline transition-colors",
                                                    isCurrent
                                                        ? "bg-[var(--bg-surface)] font-semibold text-[var(--text-primary)]"
                                                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--brand-light)]"
                                                )}
                                            >
                                                <span className="w-6 shrink-0 text-right font-mono tabular-nums text-[var(--text-muted)]">
                                                    {post.series?.part}
                                                </span>
                                                <span>{post.title}</span>
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ol>
                        </div>
                    ))}
                </div>

                <Link
                    href={seriesHref}
                    className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-[var(--brand-light)] no-underline hover:underline"
                >
                    {isSpanish ? "Ir a la página de la serie" : "Go to the series page"}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
            </details>
        </section>
    );
}
