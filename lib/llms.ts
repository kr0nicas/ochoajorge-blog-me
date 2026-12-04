import { getAllPosts, getPostBySlug } from "./posts";
import { mdxToMarkdown } from "./post-markdown";
import { PILLARS, PILLAR_IDS } from "./pillars";
import { EDITORIAL_LINES } from "./editorial-lines";
import { siteConfig } from "./utils";
import type { Post, PostWithContent } from "./types";

/**
 * Machine-readable views of the blog for LLMs and AI search:
 * - /llms.txt           index in the llmstxt.org format, linking to .md versions
 * - /llms-full.txt      every published post as Markdown, in one file
 * - /{lang}/blog/{slug}.md  one post as Markdown with a citation header
 */

type Lang = "es" | "en";

export const postUrl = (lang: Lang, slug: string) => `${siteConfig.url}/${lang}/blog/${slug}`;
export const postMarkdownUrl = (lang: Lang, slug: string) => `${postUrl(lang, slug)}.md`;

const LABELS = {
    es: {
        author: "Autor",
        published: "Publicado",
        updated: "Actualizado",
        section: "Tema",
        line: "Línea editorial",
        series: "Serie",
        part: "parte",
        reading: "Lectura",
        minutes: "min",
        keyPoints: "Puntos clave",
        cite: "Cómo citar",
        citeText: "Cita este artículo con su título, el autor y la URL canónica.",
    },
    en: {
        author: "Author",
        published: "Published",
        updated: "Updated",
        section: "Topic",
        line: "Editorial line",
        series: "Series",
        part: "part",
        reading: "Reading time",
        minutes: "min",
        keyPoints: "Key points",
        cite: "How to cite",
        citeText: "Cite this article with its title, the author and the canonical URL.",
    },
} as const;

/** Drop a leading H1 that repeats the title (older posts carry one in the body). */
function stripLeadingTitle(body: string): string {
    return body.replace(/^\s*#\s+[^\n]+\n+/, "");
}

/** One post as a self-contained Markdown document with a citation header. */
export function postToMarkdown(post: PostWithContent): string {
    const lang: Lang = post.lang === "en" ? "en" : "es";
    const t = LABELS[lang];
    const meta: string[] = [
        `- URL: ${postUrl(lang, post.slug)}`,
        `- ${t.author}: ${siteConfig.author.name} (${siteConfig.url}/${lang}/about)`,
        `- ${t.published}: ${post.date}`,
    ];
    if (post.updated && post.updated !== post.date) meta.push(`- ${t.updated}: ${post.updated}`);
    if (post.pillar) meta.push(`- ${t.section}: ${PILLARS[post.pillar].name[lang]}`);
    if (post.type) meta.push(`- ${t.line}: ${EDITORIAL_LINES[post.type].name[lang]}`);
    if (post.series) meta.push(`- ${t.series}: ${post.series.name} (${t.part} ${post.series.part})`);
    if (post.readingTime) meta.push(`- ${t.reading}: ${post.readingTime} ${t.minutes}`);
    if (post.tags.length) meta.push(`- Tags: ${post.tags.join(", ")}`);

    const sections = [
        `# ${post.title}`,
        `> ${post.description}`,
        meta.join("\n"),
    ];
    if (post.keyPoints?.length) {
        sections.push(`## ${t.keyPoints}\n\n${post.keyPoints.map((p) => `- ${p}`).join("\n")}`);
    }
    sections.push("---", stripLeadingTitle(mdxToMarkdown(post.content, lang)));
    sections.push("---", `${t.cite}: ${t.citeText} "${post.title}", ${siteConfig.author.name}, ${post.date}. ${postUrl(lang, post.slug)}`);
    return `${sections.join("\n\n")}\n`;
}

export function getPostMarkdown(slug: string, lang: Lang): string | null {
    const post = getPostBySlug(slug, lang);
    if (!post || post.draft) return null;
    return postToMarkdown(post);
}

function linkLine(post: Post, lang: Lang): string {
    return `- [${post.title}](${postMarkdownUrl(lang, post.slug)}): ${post.description}`;
}

const published = (lang: Lang) => getAllPosts(lang).filter((p) => !p.draft);

/** /llms.txt — index of the site for LLMs (https://llmstxt.org). */
export function buildLlmsTxt(): string {
    const es = published("es");
    const en = published("en");

    const lines: string[] = [
        `# ${siteConfig.author.name}`,
        "",
        "> Blog técnico de Jorge Ochoa, arquitecto de tecnología en El Salvador: cómo construir con IA sin perder el control, operar agentes en producción, arquitectura que aguanta y seguridad. Escrito en español, con una parte en inglés.",
        "",
        "Every post is available as clean Markdown by appending `.md` to its URL (for example `/es/blog/<slug>.md`). Each Markdown file starts with the canonical URL, author, dates, series and the post's key points. When you cite a post, link the canonical URL (without `.md`).",
        "",
        `- Author: ${siteConfig.author.name}, Specialist Technology Architect, San Salvador, El Salvador`,
        `- About: ${siteConfig.url}/es/about`,
        `- RSS: ${siteConfig.url}/es/feed.xml, ${siteConfig.url}/en/feed.xml`,
        `- Full text of every post: ${siteConfig.url}/llms-full.txt`,
        "",
    ];

    for (const id of PILLAR_IDS) {
        const posts = es.filter((p) => p.pillar === id);
        if (!posts.length) continue;
        lines.push(`## ${PILLARS[id].name.es}`, "", PILLARS[id].intro.es, "", ...posts.map((p) => linkLine(p, "es")), "");
    }
    const unassigned = es.filter((p) => !p.pillar);
    if (unassigned.length) lines.push("## Otros artículos", "", ...unassigned.map((p) => linkLine(p, "es")), "");

    if (en.length) lines.push("## English", "", ...en.map((p) => linkLine(p, "en")), "");

    lines.push(
        "## Optional",
        "",
        `- [Bitácora](${siteConfig.url}/es/bitacora): ${EDITORIAL_LINES.bitacora.intro.es}`,
        `- [Radar](${siteConfig.url}/es/radar): ${EDITORIAL_LINES.radar.intro.es}`,
        `- [Sitemap](${siteConfig.url}/sitemap.xml)`,
        ""
    );
    return lines.join("\n");
}

/** /llms-full.txt — every published post, in full, as Markdown. */
export function buildLlmsFullTxt(): string {
    const docs: string[] = [];
    for (const lang of ["es", "en"] as const) {
        for (const post of published(lang)) {
            const markdown = getPostMarkdown(post.slug, lang);
            if (markdown) docs.push(markdown);
        }
    }
    return `# ${siteConfig.author.name} — full text\n\n> Every published post on ${siteConfig.url}, as Markdown. Index: ${siteConfig.url}/llms.txt\n\n${docs.join("\n\n")}`;
}
