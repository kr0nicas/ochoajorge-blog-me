import { siteConfig } from "@/lib/utils";

interface AskThisPostProps {
    slug: string;
    title: string;
    lang: string;
}

/**
 * "Pregúntale a este post": opens Claude, ChatGPT or Perplexity with the
 * post's Markdown version as context. Plain links, zero client JS.
 */
export function AskThisPost({ slug, title, lang }: AskThisPostProps) {
    const isSpanish = lang === "es";
    const markdownUrl = `${siteConfig.url}/${lang}/blog/${slug}.md`;
    const prompt = isSpanish
        ? `Lee este artículo de ${siteConfig.author.name}, "${title}": ${markdownUrl}\n\nResúmelo en 5 puntos y luego ayúdame a aplicarlo a mi caso. Cuando cites el artículo, enlaza ${siteConfig.url}/${lang}/blog/${slug}`
        : `Read this article by ${siteConfig.author.name}, "${title}": ${markdownUrl}\n\nSummarize it in 5 points, then help me apply it to my case. When you cite it, link ${siteConfig.url}/${lang}/blog/${slug}`;
    const q = encodeURIComponent(prompt);

    const targets = [
        { name: "Claude", href: `https://claude.ai/new?q=${q}` },
        { name: "ChatGPT", href: `https://chatgpt.com/?q=${q}` },
        { name: "Perplexity", href: `https://www.perplexity.ai/search?q=${q}` },
    ];

    const linkClass =
        "rounded-md border border-[var(--border)] px-2.5 py-1 text-[var(--text-secondary)] no-underline transition-colors hover:border-[var(--brand)] hover:text-[var(--brand)]";

    return (
        <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-xs" data-reader-hide>
            <span className="text-[var(--text-muted)]">
                {isSpanish ? "Pregúntale a este post:" : "Ask this post:"}
            </span>
            {targets.map(({ name, href }) => (
                <a
                    key={name}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                    aria-label={isSpanish ? `Preguntar a ${name} sobre este post (abre en una pestaña nueva)` : `Ask ${name} about this post (opens in a new tab)`}
                >
                    {name}
                </a>
            ))}
            <a
                href={`/${lang}/blog/${slug}.md`}
                className={linkClass}
                aria-label={isSpanish ? "Ver este post en Markdown (.md)" : "View this post as Markdown (.md)"}
            >
                .md
            </a>
        </div>
    );
}
