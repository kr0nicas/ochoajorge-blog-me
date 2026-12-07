import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Layers } from "lucide-react";
import { getPostsBySeries, getAllSeries } from "@/lib/posts";
import { getSeriesBlocks, getSeriesSummary } from "@/lib/series";
import { formatDate, slugify } from "@/lib/utils";

export const revalidate = 60;

interface SeriesPageProps {
    params: Promise<{ slug: string; lang: string }>;
}

/** Pre-generate a page for every series. */
export async function generateStaticParams({ params }: { params: { lang: string } }) {
    const { lang } = params;
    return getAllSeries(lang).map((name) => ({
        slug: slugify(name),
    }));
}

function findSeries(slug: string, lang: string): string | undefined {
    return getAllSeries(lang).find((s) => slugify(s) === slug);
}

export async function generateMetadata({
    params,
}: SeriesPageProps): Promise<Metadata> {
    const { slug, lang } = await params;
    const seriesName = findSeries(slug, lang);
    const isSpanish = lang === "es";

    if (!seriesName) return { title: isSpanish ? "Serie no encontrada" : "Series not found" };

    const description =
        getSeriesSummary(seriesName, lang) ??
        (isSpanish
            ? `Todas las partes de la serie "${seriesName}", en orden y agrupadas por tema.`
            : `Every part of the "${seriesName}" series, in order and grouped by topic.`);

    return {
        title: `${isSpanish ? "Serie" : "Series"}: ${seriesName}`,
        description,
        alternates: { canonical: `/${lang}/series/${slug}` },
        openGraph: {
            title: seriesName,
            description,
            type: "website",
            url: `/${lang}/series/${slug}`,
        },
    };
}

export default async function SeriesPage({ params }: SeriesPageProps) {
    const { slug, lang } = await params;
    const seriesName = findSeries(slug, lang);

    if (!seriesName) {
        // A series that only exists in the other language: 308 there, not 404.
        const other = lang === "en" ? "es" : "en";
        if (findSeries(slug, other)) permanentRedirect(`/${other}/series/${slug}`);
        notFound();
    }

    const isSpanish = lang === "es";
    const posts = getPostsBySeries(seriesName, lang);
    const blocks = getSeriesBlocks(seriesName, lang, posts);
    const summary = getSeriesSummary(seriesName, lang);
    const first = posts[0];
    const latest = [...posts].sort((a, b) => (a.date < b.date ? 1 : -1))[0];
    const hasBlocks = blocks.length > 1;

    return (
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
            <Link
                href={`/${lang}/blog`}
                className="group mb-8 inline-flex items-center gap-2 text-sm font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--brand-light)]"
            >
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
                {isSpanish ? "Todos los artículos" : "All articles"}
            </Link>

            {/* Header */}
            <header className="mb-12 border-b border-[var(--border)] pb-10">
                <p className="mb-4 flex items-center gap-2 font-mono text-sm text-[var(--brand)]">
                    <Layers className="h-4 w-4" aria-hidden="true" />
                    {isSpanish ? `// serie · ${posts.length} partes` : `// series · ${posts.length} parts`}
                </p>

                <h1 className="font-display text-4xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl">
                    {seriesName}
                </h1>

                {summary && (
                    <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--text-secondary)]">
                        {summary}
                    </p>
                )}

                <div className="mt-8 flex flex-wrap gap-3">
                    {first && (
                        <Link
                            href={`/${lang}/blog/${first.slug}`}
                            className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-[var(--text-on-brand)] no-underline transition-colors hover:bg-[var(--brand-dark)]"
                        >
                            {isSpanish ? "Empezar por la parte 1" : "Start with part 1"}
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                    )}
                    {latest && latest.slug !== first?.slug && (
                        <Link
                            href={`/${lang}/blog/${latest.slug}`}
                            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] no-underline transition-colors hover:border-[var(--border-brand)] hover:text-[var(--brand-light)]"
                        >
                            {isSpanish ? "Leer la más reciente" : "Read the latest"}
                        </Link>
                    )}
                </div>

                {hasBlocks && (
                    <nav aria-label={isSpanish ? "Bloques de la serie" : "Series sections"} className="mt-8">
                        <ol className="flex list-none flex-wrap gap-2 p-0">
                            {blocks.map((block, index) => (
                                <li key={block.title}>
                                    <a
                                        href={`#bloque-${index + 1}`}
                                        className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1 text-sm text-[var(--text-secondary)] no-underline transition-colors hover:border-[var(--border-brand)] hover:text-[var(--brand-light)]"
                                    >
                                        {block.title}
                                        <span className="font-mono text-xs text-[var(--text-muted)]">{block.posts.length}</span>
                                    </a>
                                </li>
                            ))}
                        </ol>
                    </nav>
                )}
            </header>

            {/* Blocks */}
            <div className="space-y-14">
                {blocks.map((block, index) => (
                    <section
                        key={block.title || index}
                        id={hasBlocks ? `bloque-${index + 1}` : undefined}
                        aria-labelledby={hasBlocks ? `bloque-${index + 1}-title` : undefined}
                        className="scroll-mt-24"
                    >
                        {hasBlocks && (
                            <header className="mb-5">
                                <p className="font-mono text-xs text-[var(--text-muted)]">
                                    {isSpanish ? `Bloque ${index + 1}` : `Section ${index + 1}`}
                                </p>
                                <h2
                                    id={`bloque-${index + 1}-title`}
                                    className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)]"
                                >
                                    {block.title}
                                </h2>
                                {block.description && (
                                    <p className="mt-2 max-w-2xl text-[var(--text-secondary)]">{block.description}</p>
                                )}
                            </header>
                        )}

                        <ol className="list-none divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] p-0">
                            {block.posts.map((post) => (
                                <li key={post.slug}>
                                    <Link
                                        href={`/${lang}/blog/${post.slug}`}
                                        className="group flex gap-4 px-5 py-4 no-underline transition-colors hover:bg-[var(--bg-surface)]"
                                    >
                                        <span className="w-7 shrink-0 pt-0.5 text-right font-mono text-sm tabular-nums text-[var(--text-muted)]">
                                            {post.series?.part}
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block font-medium text-[var(--text-primary)] group-hover:text-[var(--brand-light)]">
                                                {post.title}
                                            </span>
                                            <span className="mt-1 block font-mono text-xs text-[var(--text-muted)]">
                                                {formatDate(post.date, lang)}
                                                {post.readingTime
                                                    ? ` · ${post.readingTime} ${isSpanish ? "min" : "min read"}`
                                                    : ""}
                                            </span>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ol>
                    </section>
                ))}
            </div>
        </div>
    );
}
