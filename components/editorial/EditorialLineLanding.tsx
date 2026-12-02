import Link from "next/link";
import { Rss } from "lucide-react";
import type { EditorialLineDef } from "@/lib/editorial-lines";
import { getPostsByType } from "@/lib/posts";
import { PostCard } from "@/components/blog/PostCard";
import { getReactionCounts } from "@/lib/reactions";

interface EditorialLineLandingProps {
    lang: "es" | "en";
    line: EditorialLineDef;
}

/** Landing page of one editorial line (bitácora or radar): intro, RSS link and its posts. */
export async function EditorialLineLanding({ lang, line }: EditorialLineLandingProps) {
    const posts = getPostsByType(line.id, lang);
    const reactionCounts = await getReactionCounts(
        lang,
        posts.map((post) => post.slug)
    );
    const isSpanish = lang === "es";

    return (
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
            <p className="kicker mb-2">{`// ${line.id}`}</p>
            <h1 className="font-display text-4xl font-bold text-[var(--text-primary)] sm:text-5xl">
                {line.name[lang]}
            </h1>
            <p className="mt-3 max-w-2xl text-lg text-[var(--text-secondary)]">{line.intro[lang]}</p>
            <a
                href={`/${lang}/${line.route}/feed.xml`}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--brand)]"
            >
                <Rss className="h-4 w-4" aria-hidden="true" />
                {isSpanish ? `Suscribirse solo a ${line.name.es}` : `Subscribe to ${line.name.en} only`}
            </a>

            {posts.length > 0 ? (
                <ul className="mt-10 grid gap-5 sm:grid-cols-2" role="list">
                    {posts.map((post) => (
                        <li key={post.slug}>
                            <PostCard post={post} lang={lang} reactions={reactionCounts[post.slug]} />
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="card mt-10 p-8 text-center">
                    <p className="text-[var(--text-secondary)]">
                        {isSpanish ? "Aún no hay artículos en esta sección." : "No articles here yet."}
                    </p>
                    {lang === "en" && (
                        <Link href={`/es/${line.route}`} className="mt-3 inline-block text-sm font-medium text-[var(--brand)]">
                            Read the Spanish section →
                        </Link>
                    )}
                </div>
            )}
        </div>
    );
}
