import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { findPostInOtherLocale, getPostBySlug, getPostSlugs } from "@/lib/posts";
import { compileMDXContent } from "@/lib/mdx";
import { siteConfig, type MetadataOverride } from "@/lib/utils";
import { PostHeader } from "@/components/blog/PostHeader";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import { TableOfContents } from "@/components/blog/TableOfContents";
import { SeriesNav } from "@/components/blog/SeriesNav";
import { SeriesIndex } from "@/components/blog/SeriesIndex";
import { RelatedPosts } from "@/components/blog/RelatedPosts";
import { ReaderMode } from "@/components/blog/ReaderMode";
import { Comments } from "@/components/blog/Comments";
import { ReferencePanel } from "@/components/blog/ReferencePanel";
import { CitationButton } from "@/components/blog/CitationButton";
import { ShareButton } from "@/components/blog/ShareButton";
import { PostSubscribe } from "@/components/blog/PostSubscribe";
import { GitHubIcon } from "@/components/icons/BrandIcons";
import { slugify } from "@/lib/utils";
import { JsonLd } from "@/components/seo/JsonLd";
import { postGraph } from "@/lib/structured-data";
import { postLanguageAlternates } from "@/lib/post-translations";

interface PostPageProps {
    params: Promise<{ slug: string; lang: string }>;
}

export async function generateStaticParams({ params }: { params: { lang: string } }) {
    const { lang } = params;
    return getPostSlugs(lang).map((slug) => ({ slug }));
}

export async function generateMetadata({
    params,
}: PostPageProps): Promise<Metadata> {
    const { slug, lang } = await params;
    const post = getPostBySlug(slug, lang);
    if (!post) return {};

    const override: MetadataOverride | undefined = siteConfig.metadataOverrides?.[post.slug];
    const metadataTitle = override?.title ?? post.title;
    const metadataDescription = override?.description ?? post.description;
    const metadataCanonical =
        override?.canonical ?? `${siteConfig.url}/${lang}/blog/${post.slug}`;

    // Only an explicit human override keeps emitting og/twitter images here.
    // Otherwise the file-convention `opengraph-image.tsx` (the hybrid OG
    // template) supplies og:image, and X falls back to og:image when no
    // twitter:image is present — the raw AI-generated cover must never
    // hijack the share image.
    const explicitOgImage = override?.ogImage;
    const normalizedOgImage =
        explicitOgImage && !explicitOgImage.startsWith("http")
            ? new URL(explicitOgImage.startsWith("/") ? explicitOgImage : `/${explicitOgImage}`, siteConfig.url).toString()
            : explicitOgImage;
    const ogTitle = override?.ogTitle ?? metadataTitle;
    const ogDescription = override?.ogDescription ?? metadataDescription;

    return {
        title: metadataTitle,
        description: metadataDescription,
        alternates: {
            canonical: metadataCanonical,
            // hreflang only for declared translations (config/post-translations.json)
            languages: postLanguageAlternates(post.slug, lang),
            // Markdown version for LLMs and readers (lib/llms.ts)
            types: {
                "text/markdown": `${siteConfig.url}/${lang}/blog/${post.slug}.md`,
                "application/rss+xml": `${siteConfig.url}/${lang}/feed.xml`,
            },
        },
        openGraph: {
            title: ogTitle,
            description: ogDescription,
            type: "article",
            publishedTime: post.date,
            authors: [siteConfig.author.name],
            tags: post.tags,
            url: metadataCanonical,
            // Omit `images` without an override: an explicit [] suppresses
            // the file-convention opengraph-image and leaves posts without og:image.
            ...(normalizedOgImage
                ? {
                      images: [
                          {
                              url: normalizedOgImage,
                              width: 1200,
                              height: 630,
                              alt: metadataTitle,
                          },
                      ],
                  }
                : {}),
        },
        twitter: {
            card: "summary_large_image",
            title: ogTitle,
            description: ogDescription,
            ...(normalizedOgImage ? { images: [normalizedOgImage] } : {}),
        },
    };
}

export default async function PostPage({ params }: PostPageProps) {
    const { slug, lang } = await params;
    const post = getPostBySlug(slug, lang);

    if (!post) {
        // /en/blog/<spanish-slug> and the reverse: send readers and crawlers
        // to the post in the language it was written in instead of a 404.
        const elsewhere = findPostInOtherLocale(slug, lang);
        if (elsewhere) permanentRedirect(elsewhere);
        notFound();
    }

    const { content } = await compileMDXContent(post.content);
    const seriesSlug = post.series ? slugify(post.series.name) : undefined;

    // Normalize OG image for JSON-LD
    const ogImage =
        post.coverImage ?? post.ogImage ?? `${siteConfig.url}/${lang}/blog/${post.slug}/opengraph-image`;
    const normalizedOgImage =
        ogImage && !ogImage.startsWith("http")
            ? new URL(ogImage.startsWith("/") ? ogImage : `/${ogImage}`, siteConfig.url).toString()
            : ogImage;

    const isSpanish = lang === "es";

    return (
        <>
            {/* schema.org graph: article, breadcrumb, series, author (lib/structured-data.ts) */}
            <JsonLd schema={postGraph(post, isSpanish ? "es" : "en", normalizedOgImage)} />

            {/* Reading progress bar */}
            <ReadingProgress />

            {/* Reader mode toggle — floating top-right */}
            <div className="fixed right-4 top-20 z-40" data-reader-control>
                <ReaderMode lang={lang} />
            </div>

            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
                <div className="xl:grid xl:grid-cols-[1fr_280px] xl:gap-12">
                    {/* ── Article ─────────────────────────────────── */}
                    <article className="min-w-0">
                        <div className="mx-auto max-w-3xl">
                            <PostHeader post={post} lang={lang} />

                            {post.series && (
                                <SeriesNav
                                    seriesName={post.series.name}
                                    currentSlug={post.slug}
                                    lang={lang}
                                />
                            )}

                            <div className="xl:hidden" data-reader-hide>
                                <TableOfContents lang={lang} variant="mobile" />
                            </div>

                            {/* MDX Content */}
                            <div
                                id="article-content"
                                className="prose-blog prose max-w-none"
                            >
                                {content}
                            </div>

                            {post.series && (
                                <SeriesIndex
                                    seriesName={post.series.name}
                                    currentSlug={post.slug}
                                    lang={lang}
                                />
                            )}

                            <ReferencePanel
                                lang={lang as "es" | "en"}
                                tags={post.tags}
                                seriesName={post.series?.name}
                                seriesSlug={seriesSlug}
                                resources={post.resources}
                            />

                            {/* Related Posts */}
                            <RelatedPosts currentPost={post} lang={lang} />

                            {/* Newsletter (one field) + visible RSS */}
                            <PostSubscribe lang={lang} type={post.type} />

                            {/* Discussion */}
                            <Comments lang={lang} />

                            {/* Footer */}
                            <footer className="mt-16 border-t border-[var(--border)] pt-8">
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex flex-col gap-2">
                                        <p className="text-sm text-[var(--text-muted)]">
                                            {isSpanish ? "Escrito por" : "Written by"}{" "}
                                            <span className="font-medium text-[var(--text-primary)]">
                                                {siteConfig.author.name}
                                            </span>
                                            . {isSpanish ? "¿Encontraste un error?" : "Found a typo or an error?"}
                                        </p>
                                        <div className="flex items-center gap-2">
                                            <CitationButton
                                                title={post.title}
                                                url={`${siteConfig.url}/${lang}/blog/${post.slug}`}
                                                datePublished={post.date}
                                                lang={lang as "es" | "en"}
                                            />
                                            <ShareButton
                                                title={post.title}
                                                url={`${siteConfig.url}/${lang}/blog/${post.slug}`}
                                                lang={lang as "es" | "en"}
                                            />
                                        </div>
                                    </div>
                                    <a
                                        href={siteConfig.author.github}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-4 py-2 text-sm text-[var(--text-secondary)] transition-all duration-200 hover:border-[var(--brand)] hover:text-[var(--brand-light)] no-underline"
                                    >
                                        <GitHubIcon className="h-4 w-4" />
                                        {isSpanish ? "Abrir en GitHub" : "Open on GitHub"}
                                    </a>
                                </div>
                            </footer>
                        </div>
                    </article>

                    {/* ── Table of Contents (sticky, xl only) ─────── */}
                    <aside className="hidden xl:block">
                        <div className="sticky top-24">
                            <TableOfContents lang={lang} />
                        </div>
                    </aside>
                </div>
            </div>
        </>
    );
}
