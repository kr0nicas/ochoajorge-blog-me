import { Rss } from "lucide-react";
import { NewsletterForm } from "@/components/shared/NewsletterForm";
import { EDITORIAL_LINES, type EditorialLineId } from "@/lib/editorial-lines";

interface PostSubscribeProps {
    lang: string;
    /** The post's editorial line, to offer its own feed next to the general one */
    type?: EditorialLineId;
}

/** End-of-post subscribe block: one email field plus visible RSS links. */
export function PostSubscribe({ lang, type }: PostSubscribeProps) {
    const isSpanish = lang === "es";
    const line = type ? EDITORIAL_LINES[type] : null;
    const linkClass =
        "inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-secondary)] no-underline transition-colors hover:text-[var(--brand)]";

    return (
        <section
            aria-labelledby="post-subscribe-title"
            className="mt-16 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-6"
        >
            <p className="mb-1 font-mono text-sm text-[var(--brand)]">{"// newsletter"}</p>
            <h2 id="post-subscribe-title" className="font-display text-xl font-bold text-[var(--text-primary)]">
                {isSpanish ? "¿Te sirvió? Recibe el siguiente" : "Was this useful? Get the next one"}
            </h2>
            <p className="mt-1 mb-4 text-sm text-[var(--text-secondary)]">
                {isSpanish
                    ? "Un correo cuando publico. Solo tu email, sin spam, cancelas cuando quieras."
                    : "One email when I publish. Just your email, no spam, unsubscribe anytime."}
            </p>
            <NewsletterForm lang={lang} variant="compact" idSuffix="post" />
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--border)] pt-4">
                <span className="font-mono text-xs text-[var(--text-muted)]">
                    {isSpanish ? "¿Prefieres RSS?" : "Prefer RSS?"}
                </span>
                <a href={`/${lang}/feed.xml`} className={linkClass}>
                    <Rss className="h-3.5 w-3.5" aria-hidden="true" />
                    {isSpanish ? "Todo el blog" : "Whole blog"}
                </a>
                {line && (
                    <a href={`/${lang}/${line.route}/feed.xml`} className={linkClass}>
                        <Rss className="h-3.5 w-3.5" aria-hidden="true" />
                        {isSpanish ? `Solo ${line.name.es}` : `${line.name.en} only`}
                    </a>
                )}
            </div>
        </section>
    );
}
