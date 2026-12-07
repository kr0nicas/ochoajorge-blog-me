import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { MIN_POSTS_PER_INDEXED_TAG, normalizeTag, RETIRED_TAG_REDIRECTS } from "@/lib/tags";
import { siteConfig } from "@/lib/utils";
import { getPostsByTag, getAllTags, getAllPosts } from "@/lib/posts";
import { PostCard } from "@/components/blog/PostCard";
import { Tag } from "@/components/shared/Tag";
import { getReactionCounts } from "@/lib/reactions";

export const revalidate = 60;

interface TagPageProps {
    params: Promise<{ tag: string; lang: string }>;
}

/** Pre-generate a page for every tag that exists in the content directory. */
export async function generateStaticParams({ params }: { params: { lang: string } }) {
    const { lang } = params;
    return getAllTags(lang).map((tag) => ({
        tag: encodeURIComponent(tag.toLowerCase()),
    }));
}

export async function generateMetadata({
    params,
}: TagPageProps): Promise<Metadata> {
    const { tag, lang } = await params;
    const decoded = decodeURIComponent(tag);
    const isSpanish = lang === "es";
    const postCount = getPostsByTag(decoded, lang).length;

    return {
        title: isSpanish ? `Posts con la etiqueta "${decoded}"` : `Posts tagged "${decoded}"`,
        // Self-referencing canonical; without it the page inherited none (or the
        // home page) and Google had no reason to index it on its own.
        alternates: {
            canonical: `${siteConfig.url}/${lang}/tags/${encodeURIComponent(decoded.toLowerCase())}`,
        },
        // Thin archives (one post) duplicate that post: keep links followable,
        // keep the page out of the index. Same threshold as the sitemap.
        ...(postCount < MIN_POSTS_PER_INDEXED_TAG && {
            robots: { index: false, follow: true },
        }),
        description: isSpanish
            ? `Explora todos los artículos sobre ${decoded} — arquitectura de software, Python, Next.js, IA y más.`
            : `Browse all articles about ${decoded} — software architecture, Python, Next.js, AI and more.`,
    };
}

export default async function TagPage({ params }: TagPageProps) {
    const { tag, lang } = await params;
    const decoded = decodeURIComponent(tag);
    // Old synonym URLs (e.g. /tags/evaluacion) land on the canonical tag.
    const canonicalTag = normalizeTag(decoded);
    if (canonicalTag && canonicalTag !== decoded.toLowerCase()) {
        permanentRedirect(`/${lang}/tags/${encodeURIComponent(canonicalTag)}`);
    }
    // Dropped tags (alias "") keep their indexed URL alive with a redirect.
    if (!canonicalTag) {
        const target = RETIRED_TAG_REDIRECTS[decoded.toLowerCase()];
        permanentRedirect(target ? `/${lang}/tags/${encodeURIComponent(target)}` : `/${lang}/blog`);
    }
    const posts = getPostsByTag(decoded, lang);
    const allTags = getAllTags(lang);
    const allPosts = getAllPosts(lang);
    const isSpanish = lang === "es";

    if (posts.length === 0) {
        // Tags only used in the other language were linked from both locales
        // and now 404 in Search Console: send them where the posts are.
        const other = lang === "en" ? "es" : "en";
        if (getPostsByTag(decoded, other).length > 0) {
            permanentRedirect(`/${other}/tags/${encodeURIComponent(decoded)}`);
        }
        notFound();
    }

    const reactionCounts = await getReactionCounts(
        lang,
        posts.map((post) => post.slug)
    );

    // Build a map of tag → post count for the sidebar
    const tagCounts: Record<string, number> = {};
    for (const t of allTags) {
        tagCounts[t] = allPosts.filter((p) =>
            (p.tags ?? []).map((x) => x.toLowerCase()).includes(t.toLowerCase())
        ).length;
    }

    return (
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="lg:grid lg:grid-cols-[1fr_240px] lg:gap-12">
                {/* ── Main: filtered posts ───────────────────────── */}
                <main>
                    {/* Header */}
                    <div className="mb-10">
                        <p className="mb-2 text-sm font-medium uppercase tracking-widest text-[var(--text-muted)]">
                            {isSpanish ? "Etiqueta" : "Tag"}
                        </p>
                        <h1 className="font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
                            {decoded}
                        </h1>
                        <p className="mt-2 text-[var(--text-secondary)]">
                            {posts.length} {isSpanish ? (posts.length !== 1 ? "artículos" : "artículo") : (posts.length !== 1 ? "articles" : "article")}
                        </p>
                    </div>

                    {/* Posts */}
                    <ul className="grid gap-5 sm:grid-cols-2" role="list">
                        {posts.map((post) => (
                            <li key={post.slug}>
                                <PostCard post={post} lang={lang} reactions={reactionCounts[post.slug]} />
                            </li>
                        ))}
                    </ul>
                </main>

                {/* ── Sidebar: all tags ──────────────────────────── */}
                <aside className="mt-12 lg:mt-0">
                    <div className="card p-5">
                        <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                            {isSpanish ? "Todos los temas" : "All topics"}
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {allTags.map((t) => (
                                <Tag
                                    key={t}
                                    name={t}
                                    count={tagCounts[t]}
                                    lang={lang}
                                    className={
                                        t.toLowerCase() === decoded.toLowerCase()
                                            ? "border-[var(--brand)] bg-[var(--brand)] bg-opacity-20"
                                            : ""
                                    }
                                />
                            ))}
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
}
