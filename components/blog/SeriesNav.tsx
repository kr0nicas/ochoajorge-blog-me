import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getSeriesNavigation } from "@/lib/series";
import { slugify } from "@/lib/utils";

interface SeriesNavProps {
    seriesName: string;
    currentSlug: string;
    lang: string;
}

/**
 * Compact one-line series marker shown above the article body:
 * "Part N of M · Series" plus previous/next. The full index lives at the
 * end of the post (SeriesIndex) so the reader reaches the content first.
 */
export function SeriesNav({ seriesName, currentSlug, lang }: SeriesNavProps) {
    const nav = getSeriesNavigation(seriesName, currentSlug, lang);
    if (!nav) return null;

    const isSpanish = lang === "es";
    const linkClass =
        "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[var(--text-secondary)] no-underline transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--brand-light)]";

    return (
        <nav
            aria-label={isSpanish ? "Navegación de la serie" : "Series navigation"}
            className="mb-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm"
            data-reader-hide
        >
            <p className="m-0 min-w-0 text-[var(--text-muted)]">
                <span className="font-mono">
                    {isSpanish
                        ? `Parte ${nav.position} de ${nav.total}`
                        : `Part ${nav.position} of ${nav.total}`}
                </span>
                {" · "}
                <Link
                    href={`/${lang}/series/${slugify(seriesName)}`}
                    className="font-medium text-[var(--text-primary)] no-underline hover:text-[var(--brand-light)]"
                >
                    {seriesName}
                </Link>
            </p>

            <div className="flex items-center gap-1">
                {nav.previous && (
                    <Link
                        href={`/${lang}/blog/${nav.previous.slug}`}
                        rel="prev"
                        className={linkClass}
                        aria-label={`${isSpanish ? "Parte anterior" : "Previous part"}: ${nav.previous.title}`}
                    >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                        {isSpanish ? "Anterior" : "Previous"}
                    </Link>
                )}
                {nav.next && (
                    <Link
                        href={`/${lang}/blog/${nav.next.slug}`}
                        rel="next"
                        className={linkClass}
                        aria-label={`${isSpanish ? "Parte siguiente" : "Next part"}: ${nav.next.title}`}
                    >
                        {isSpanish ? "Siguiente" : "Next"}
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                )}
            </div>
        </nav>
    );
}
