import { getPostSlugs } from "@/lib/posts";
import { getPostMarkdown, postUrl } from "@/lib/llms";

/**
 * Markdown version of a post. Public URL: /{lang}/blog/{slug}.md
 * (rewritten here in next.config.ts).
 */
export const dynamicParams = false;

export function generateStaticParams() {
    return (["es", "en"] as const).flatMap((lang) => getPostSlugs(lang).map((slug) => ({ lang, slug })));
}

export async function GET(_request: Request, { params }: { params: Promise<{ lang: string; slug: string }> }) {
    const { lang, slug } = await params;
    if (lang !== "es" && lang !== "en") return new Response("Not found", { status: 404 });
    const markdown = getPostMarkdown(slug, lang);
    if (!markdown) return new Response("Not found", { status: 404 });
    return new Response(markdown, {
        headers: {
            "Content-Type": "text/markdown; charset=utf-8",
            // The HTML page is the canonical; the Markdown is an alternate view of it.
            Link: `<${postUrl(lang, slug)}>; rel="canonical"`,
            "X-Robots-Tag": "noindex",
        },
    });
}
