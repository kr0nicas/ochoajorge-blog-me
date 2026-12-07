import type { Metadata } from "next";
import { getAllPosts, getAllTags } from "@/lib/posts";
import { Tag } from "@/components/shared/Tag";
import { PostGrid } from "@/components/blog/PostGrid";
import { getReactionCounts } from "@/lib/reactions";
import { localizedAlternates } from "@/lib/utils";
import { MIN_POSTS_PER_LISTED_TAG } from "@/lib/tags";
import { EDITORIAL_LINES } from "@/lib/editorial-lines";
import Link from "next/link";

export async function generateMetadata({
    params,
}: {
    params: Promise<{ lang: string }>;
}): Promise<Metadata> {
    const { lang } = await params;
    return {
        title: "Blog",
        description:
            "Articles on software architecture, Python, Next.js, AI systems, and building production-grade software.",
        alternates: localizedAlternates(lang, { es: "/blog", en: "/blog" }),
    };
}

export const revalidate = 60;

export default async function BlogPage({
    params,
}: {
    params: Promise<{ lang: string }>;
}) {
    const { lang } = await params;
    const isSpanish = lang === "es";
    const posts = getAllPosts(lang);
    const tags = getAllTags(lang);
    const reactionCounts = await getReactionCounts(
        lang,
        posts.map((post) => post.slug)
    );

    const tagCounts: Record<string, number> = {};
    for (const tag of tags) {
        tagCounts[tag] = posts.filter((p) =>
            (p.tags ?? []).map((t) => t.toLowerCase()).includes(tag.toLowerCase())
        ).length;
    }
    // Long-tail tags (one post) stay reachable from each post, not in the cloud.
    const listedTags = tags
        .filter((tag) => tagCounts[tag] >= MIN_POSTS_PER_LISTED_TAG)
        .sort((a, b) => tagCounts[b] - tagCounts[a] || a.localeCompare(b));
    const lineCounts = {
        bitacora: posts.filter((p) => p.type === "bitacora").length,
        radar: posts.filter((p) => p.type === "radar").length,
    };

    return (
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="mb-12">
                <h1 className="font-display text-4xl font-bold text-[var(--text-primary)] sm:text-5xl">
                    Blog
                </h1>
                <p className="mt-3 text-lg text-[var(--text-secondary)]">
                    {isSpanish
                        ? "Ideas sobre arquitectura, Python, IA y construcción de software que dure."
                        : "Thoughts on architecture, Python, AI, and building software that lasts."}
                    {posts.length > 0 && (
                        <span className="ml-2 text-sm text-[var(--text-muted)]">
                            ({posts.length} {isSpanish ? (posts.length !== 1 ? "artículos" : "artículo") : (posts.length !== 1 ? "articles" : "article")})
                        </span>
                    )}
                </p>
            </div>

            <nav
                aria-label={isSpanish ? "Líneas editoriales" : "Editorial lines"}
                className="mb-6 flex flex-wrap gap-3"
            >
                {Object.values(EDITORIAL_LINES)
                    .filter((line) => lineCounts[line.id] > 0)
                    .map((line) => (
                        <Link key={line.id} href={`/${lang}/${line.route}`} className="tag font-semibold">
                            {line.name[isSpanish ? "es" : "en"]}
                            <span className="ml-1.5 text-[var(--text-muted)]">{lineCounts[line.id]}</span>
                        </Link>
                    ))}
            </nav>

            {listedTags.length > 0 && (
                <div className="mb-10 flex flex-wrap gap-2">
                    {listedTags.map((tag) => (
                        <Tag key={tag} name={tag} count={tagCounts[tag]} lang={lang} />
                    ))}
                </div>
            )}

            {posts.length === 0 ? (
                <div className="card flex flex-col items-center justify-center py-24 text-center">
                    <p className="text-3xl">✍️</p>
                    <p className="mt-4 text-[var(--text-secondary)]">
                        {isSpanish ? "El primer post llegará pronto..." : "First post coming soon..."}
                    </p>
                </div>
            ) : (
                <PostGrid
                    posts={posts}
                    lang={lang}
                    initialCount={8}
                    loadStep={6}
                    reactionCounts={reactionCounts}
                />
            )}
        </div>
    );
}
