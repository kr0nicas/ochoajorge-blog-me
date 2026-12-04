import { siteConfig, slugify } from "./utils";
import { PILLARS } from "./pillars";
import { EDITORIAL_LINES } from "./editorial-lines";
import type { Post } from "./types";

/**
 * schema.org graph for the site. Every node has a stable @id so search engines
 * and AI crawlers can join the pieces: the same Person writes every post, every
 * post belongs to the same WebSite, and series parts point to one series node.
 */

type Lang = "es" | "en";
type Node = Record<string, unknown>;

export const PERSON_ID = `${siteConfig.url}/#person`;
export const WEBSITE_ID = `${siteConfig.url}/#website`;

const inLanguage = (lang: Lang) => (lang === "es" ? "es" : "en");

export function personNode(): Node {
    return {
        "@type": "Person",
        "@id": PERSON_ID,
        name: siteConfig.author.name,
        url: `${siteConfig.url}/es/about`,
        image: siteConfig.ogImage,
        jobTitle: "Specialist Technology Architect",
        worksFor: { "@type": "Organization", name: "Equifax LATAM", url: "https://www.equifax.com" },
        homeLocation: { "@type": "Place", name: "San Salvador, El Salvador" },
        sameAs: [
            siteConfig.author.linkedin,
            siteConfig.author.github,
            `https://x.com/${siteConfig.author.twitter.replace("@", "")}`,
            siteConfig.author.bluesky,
        ],
        knowsAbout: [
            "Software Architecture",
            "AI Agents",
            "Multi-Agent Systems",
            "Model Context Protocol",
            "Clean Architecture",
            "Hexagonal Architecture",
            "Google Cloud Platform",
            "Kubernetes",
            "Go",
            "Python",
            "Application Security",
        ],
        description:
            "Specialist Technology Architect from El Salvador with 10+ years of experience in cloud architecture, distributed systems and AI agents in production.",
    };
}

export function websiteNode(): Node {
    return {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: siteConfig.name,
        url: siteConfig.url,
        description: siteConfig.description,
        inLanguage: ["es", "en"],
        publisher: { "@id": PERSON_ID },
        author: { "@id": PERSON_ID },
    };
}

export const seriesId = (lang: Lang, name: string) => `${siteConfig.url}/${lang}/series/${slugify(name)}#series`;

export function seriesNode(lang: Lang, name: string, parts?: Array<{ title: string; slug: string }>): Node {
    return {
        "@type": "CreativeWorkSeries",
        "@id": seriesId(lang, name),
        name,
        url: `${siteConfig.url}/${lang}/series/${slugify(name)}`,
        inLanguage: inLanguage(lang),
        author: { "@id": PERSON_ID },
        ...(parts?.length
            ? {
                  hasPart: parts.map((part) => ({
                      "@type": "BlogPosting",
                      "@id": `${siteConfig.url}/${lang}/blog/${part.slug}#article`,
                      headline: part.title,
                      url: `${siteConfig.url}/${lang}/blog/${part.slug}`,
                  })),
              }
            : {}),
    };
}

export function breadcrumbNode(items: Array<{ name: string; url: string }>, id: string): Node {
    return {
        "@type": "BreadcrumbList",
        "@id": id,
        itemListElement: items.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            item: item.url,
        })),
    };
}

/** Full graph for a post page: article, breadcrumb, series and author. */
export function postGraph(post: Post, lang: Lang, image: string): Node {
    const url = `${siteConfig.url}/${lang}/blog/${post.slug}`;
    const pillar = post.pillar ? PILLARS[post.pillar] : null;
    const pillarUrl = pillar ? `${siteConfig.url}/${lang}/${lang === "es" ? "temas" : "topics"}/${pillar.routeSlug[lang]}` : null;

    const crumbs = [
        { name: lang === "es" ? "Inicio" : "Home", url: `${siteConfig.url}/${lang}` },
        { name: "Blog", url: `${siteConfig.url}/${lang}/blog` },
        ...(pillar && pillarUrl ? [{ name: pillar.name[lang], url: pillarUrl }] : []),
        { name: post.title, url },
    ];

    const article: Node = {
        // TechArticle: technical depth; BlogPosting: it is a dated blog entry.
        "@type": ["BlogPosting", "TechArticle"],
        "@id": `${url}#article`,
        headline: post.title,
        description: post.description,
        ...(post.keyPoints?.length ? { abstract: post.keyPoints.join(" ") } : {}),
        url,
        mainEntityOfPage: { "@type": "WebPage", "@id": url, url, breadcrumb: { "@id": `${url}#breadcrumb` } },
        inLanguage: inLanguage(lang),
        datePublished: post.date,
        dateModified: post.updated ?? post.date,
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        isPartOf: [
            { "@id": WEBSITE_ID },
            ...(post.series ? [{ "@id": seriesId(lang, post.series.name) }] : []),
        ],
        ...(post.series ? { position: post.series.part } : {}),
        image: { "@type": "ImageObject", url: image, width: 1200, height: 630 },
        ...(pillar ? { articleSection: pillar.name[lang] } : {}),
        ...(post.type ? { genre: EDITORIAL_LINES[post.type].name[lang] } : {}),
        keywords: post.tags,
        ...(post.wordCount ? { wordCount: post.wordCount } : {}),
        ...(post.readingTime ? { timeRequired: `PT${post.readingTime}M` } : {}),
        proficiencyLevel: "Expert",
        isAccessibleForFree: true,
        // Plain-Markdown rendition for LLMs (see lib/llms.ts)
        encoding: { "@type": "MediaObject", encodingFormat: "text/markdown", contentUrl: `${url}.md` },
    };

    return {
        "@context": "https://schema.org",
        "@graph": [
            article,
            breadcrumbNode(crumbs, `${url}#breadcrumb`),
            ...(post.series ? [seriesNode(lang, post.series.name)] : []),
            personNode(),
        ],
    };
}

/** Site-wide graph rendered by the root layout. */
export function siteGraph(): Node {
    return { "@context": "https://schema.org", "@graph": [personNode(), websiteNode()] };
}

/** Serialize for a <script type="application/ld+json">, safe against "</script>" in content. */
export function serializeJsonLd(data: Node): string {
    return JSON.stringify(data).replace(/</g, "\\u003c");
}
