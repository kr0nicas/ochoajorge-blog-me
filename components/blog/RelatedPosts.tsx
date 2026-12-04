import Link from "next/link";
import { ArrowRight, Layers } from "lucide-react";
import type { Post } from "@/lib/types";
import { relatedByTopic } from "@/lib/search";
import { formatDate } from "@/lib/utils";
import { Tag } from "@/components/shared/Tag";

interface RelatedPostsProps {
    currentPost: Post;
    lang: string;
}

/**
 * Related posts by what they actually talk about (TF-IDF cosine over title,
 * key points, headings and body; see lib/search.ts), with at most one part of
 * the same series: the series index already lists every part.
 */
export function RelatedPosts({ currentPost, lang }: RelatedPostsProps) {
    const related = relatedByTopic(currentPost.slug, lang === "en" ? "en" : "es", 3).map((r) => r.post);
    const isSpanish = lang === "es";

    if (related.length === 0) return null;

    return (
        <section className="mt-16 border-t border-[var(--border)] pt-12">
            <div className="mb-6">
                <p className="mb-1 text-xs font-bold uppercase tracking-widest text-[var(--brand-light)]">
                    {isSpanish ? "Sigue leyendo" : "Keep reading"}
                </p>
                <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                    {isSpanish ? "Sobre el mismo tema" : "On the same topic"}
                </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((post) => (
                    <Link
                        key={post.slug}
                        href={`/${lang}/blog/${post.slug}`}
                        className="group block rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)] transition-all duration-200 hover:border-[var(--border-brand)] hover:shadow-[var(--shadow-brand-sm)] hover:-translate-y-0.5 no-underline"
                    >
                        {/* Series badge */}
                        {post.series && (
                            <div className="mb-2 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--brand-light)]">
                                <Layers className="h-3 w-3" />
                                {isSpanish ? `Parte ${post.series.part}` : `Part ${post.series.part}`}
                            </div>
                        )}

                        {/* Tags */}
                        {(post.tags ?? []).slice(0, 2).length > 0 && (
                            <div className="mb-3 flex flex-wrap gap-1.5">
                                {(post.tags ?? []).slice(0, 2).map((tag) => (
                                    <Tag key={tag} name={tag} linkable={false} lang={lang} />
                                ))}
                            </div>
                        )}

                        {/* Title */}
                        <h3 className="font-display text-sm font-semibold leading-snug text-[var(--text-primary)] transition-colors duration-200 group-hover:text-[var(--brand-light)]">
                            {post.title}
                        </h3>

                        {/* Description */}
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                            {post.keyPoints?.[0] ?? post.description}
                        </p>

                        {/* Footer */}
                        <div className="mt-4 flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                            <span>{formatDate(post.date, lang)}</span>
                            <span className="flex items-center gap-1 text-[var(--brand-light)] opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100">
                                {isSpanish ? "Leer" : "Read"}
                                <ArrowRight className="h-3 w-3" />
                            </span>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}
