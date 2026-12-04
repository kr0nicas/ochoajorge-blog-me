import fs from "fs";
import path from "path";
import matter from "gray-matter";
import type { Post, PostWithContent } from "./types";
import { isPillarId, type PillarId } from "./pillars";
import { isEditorialLineId, type EditorialLineId } from "./editorial-lines";
import { normalizeTags } from "./tags";
import { computeReadingStats } from "./post-markdown";
import postRedirects from "../config/post-redirects.json";

const BASE_POSTS_DIR = path.join(process.cwd(), "content/posts");

/** Editorial timezone: a post dated "YYYY-MM-DD" goes live at 00:00 in this zone. */
const PUBLISH_TIMEZONE = "America/El_Salvador";

/** Today's date in the editorial timezone, as "YYYY-MM-DD". */
export function todayInPublishTimezone(now: Date = new Date()): string {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: PUBLISH_TIMEZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(now);
}

/**
 * A post with `draft: false` and a future `date` is scheduled: it stays hidden
 * in production until that date arrives (a daily rebuild releases it).
 */
export function isScheduled(date: unknown, now: Date = new Date()): boolean {
    // Unquoted YAML dates arrive as Date objects; quoted ones as strings.
    const iso = date instanceof Date ? date.toISOString() : date;
    if (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return false;
    return iso.slice(0, 10) > todayInPublishTimezone(now);
}


/** Normalize a YAML date (Date object or string) to "YYYY-MM-DD". */
function toIsoDate(value: unknown): string | undefined {
    if (value instanceof Date) return value.toISOString().slice(0, 10);
    if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
    return undefined;
}

/**
 * Get all post slugs for a specific locale.
 */
export function getPostSlugs(locale: string = "es"): string[] {
    const localeDir = path.join(BASE_POSTS_DIR, locale);
    if (!fs.existsSync(localeDir)) return [];

    return fs
        .readdirSync(localeDir)
        .filter((file) => {
            // Only accept .mdx and .md files
            const isMarkdownFile = file.endsWith(".mdx") || file.endsWith(".md");
            if (!isMarkdownFile) return false;

            // Exclude social media templates (LinkedIn, X threads)
            const slug = file.replace(/\.(mdx|md)$/, "");
            const isSocialTemplate = slug.startsWith("linkedin-") || slug.startsWith("x-thread-");

            return !isSocialTemplate;
        })
        .map((file) => file.replace(/\.(mdx|md)$/, ""));
}

/**
 * Parse a single post by slug and locale.
 */
export function getPostBySlug(slug: string, locale: string = "es"): PostWithContent | null {
    const mdxPath = path.join(BASE_POSTS_DIR, locale, `${slug}.mdx`);
    const mdPath = path.join(BASE_POSTS_DIR, locale, `${slug}.md`);
    const filePath = fs.existsSync(mdxPath) ? mdxPath : mdPath;

    if (!fs.existsSync(filePath)) return null;

    const raw = fs.readFileSync(filePath, "utf-8");
    const { data, content } = matter(raw);

    if (process.env.NODE_ENV === "production" && (data.draft || isScheduled(data.date))) return null;

    const lang = locale === "en" ? "en" : "es";
    const stats = computeReadingStats(content, lang);
    const keyPoints = Array.isArray(data.keyPoints)
        ? data.keyPoints.map((point: unknown) => String(point ?? "").trim()).filter(Boolean)
        : undefined;

    return {
        slug,
        title: data.title ?? slug,
        description: data.description ?? "",
        date: data.date ?? new Date().toISOString().split("T")[0],
        tags: normalizeTags(data.tags),
        draft: data.draft ?? false,
        pillar: isPillarId(data.pillar) ? data.pillar : undefined,
        type: isEditorialLineId(data.type) ? data.type : undefined,
        coverImage: data.coverImage,
        readingTime: stats.minutes,
        wordCount: stats.words,
        keyPoints: keyPoints?.length ? keyPoints : undefined,
        updated: toIsoDate(data.updated),
        content,
        lang,
        featured: data.featured ?? false,
        series: data.series ? {
            name: data.series.name,
            part: data.series.part
        } : undefined,
        resources: Array.isArray(data.resources)
            ? data.resources
                  .map((item) => ({
                      label: String(item.label ?? ""),
                      url: String(item.url ?? ""),
                  }))
                  .filter((item) => item.label && item.url)
            : undefined,
        ogTitle: data.ogTitle,
        ogDescription: data.ogDescription,
        ogImage: data.ogImage ?? data.coverImage,
    };
}

/**
 * Get all posts for a locale, sorted by date with featured boost.
 * Featured posts get a 30-day boost in sorting, but very recent non-featured posts can outrank old featured posts.
 */
/**
 * In production the content folder never changes at runtime, so the parsed and
 * sorted list is cached per locale. The key includes today's date in the
 * editorial timezone so scheduled posts are released when their day starts.
 * In development every call re-reads the files to pick up edits.
 */
const postsCache = new Map<string, Post[]>();

export function getAllPosts(locale: string = "es"): Post[] {
    if (process.env.NODE_ENV !== "production") return readAllPosts(locale);
    const today = todayInPublishTimezone();
    const key = `${locale}:${today}`;
    const cached = postsCache.get(key);
    if (cached) return cached;
    const posts = readAllPosts(locale);
    for (const stale of postsCache.keys()) {
        if (!stale.endsWith(`:${today}`)) postsCache.delete(stale);
    }
    postsCache.set(key, posts);
    return posts;
}

function readAllPosts(locale: string): Post[] {
    const FEATURED_BOOST_MS = 30 * 24 * 60 * 60 * 1000; // 30 days in milliseconds

    return getPostSlugs(locale)
        .map((slug) => getPostBySlug(slug, locale))
        .filter((post): post is PostWithContent => post !== null)
        .sort((a, b) => {
            const aTimestamp = new Date(a.date).getTime() + (a.featured ? FEATURED_BOOST_MS : 0);
            const bTimestamp = new Date(b.date).getTime() + (b.featured ? FEATURED_BOOST_MS : 0);
            return bTimestamp - aTimestamp;
        });
}

/**
 * Get posts filtered by tag and locale.
 */
export function getPostsByTag(tag: string, locale: string = "es"): Post[] {
    return getAllPosts(locale).filter((post) =>
        (post.tags ?? []).map((t) => t.toLowerCase()).includes(tag.toLowerCase())
    );
}

/**
 * Get all unique tags for a locale.
 */
export function getAllTags(locale: string = "es"): string[] {
    const allTags = getAllPosts(locale).flatMap((post) => post.tags);
    return [...new Set(allTags)].sort();
}

/**
 * Get featured posts for a locale.
 */
export function getFeaturedPosts(count = 3, locale: string = "es"): Post[] {
    return getAllPosts(locale)
        .filter((post) => !post.draft)
        .slice(0, count);
}

/**
 * Hero post for the home page: first `featured: true`, newest first;
 * falls back to the most recent published post.
 */
export function getHeroPost(locale: string = "es"): Post | null {
    const published = getAllPosts(locale).filter((post) => !post.draft);
    return published.find((post) => post.featured) ?? published[0] ?? null;
}

/**
 * Get series posts for a locale.
 */
export function getPostsBySeries(seriesName: string, locale: string = "es"): Post[] {
    return getAllPosts(locale)
        .filter((post) => post.series?.name === seriesName)
        .sort((a, b) => (a.series?.part ?? 0) - (b.series?.part ?? 0));
}

/**
 * Get all unique series names for a locale.
 */
export function getAllSeries(locale: string = "es"): string[] {
    const allSeries = getAllPosts(locale)
        .map((post) => post.series?.name)
        .filter((name): name is string => !!name);
    return [...new Set(allSeries)].sort();
}

/**
 * Get posts belonging to a canonical pillar (section) for a locale.
 */
export function getPostsByPillar(pillarId: PillarId, locale: string = "es"): Post[] {
    return getAllPosts(locale).filter((post) => post.pillar === pillarId);
}

/**
 * Get posts of one editorial line (frontmatter `type`) for a locale.
 */
export function getPostsByType(type: EditorialLineId, locale: string = "es"): Post[] {
    return getAllPosts(locale).filter((post) => post.type === type);
}

/**
 * Where a post URL that does not exist in `locale` should go instead.
 *
 * Old language switchers produced /en/blog/<spanish-slug> (and the reverse),
 * which Search Console reports as 404. If the slug, or its renamed version in
 * config/post-redirects.json, is a published post in the other locale, this
 * returns that post's path so the page can 308 there. Returns null otherwise.
 */
export function findPostInOtherLocale(slug: string, locale: string): string | null {
    const other = locale === "en" ? "es" : "en";
    const renamed = (postRedirects as Record<string, Record<string, string>>)[other]?.[slug];
    for (const candidate of renamed ? [renamed, slug] : [slug]) {
        if (getPostBySlug(candidate, other)) return `/${other}/blog/${candidate}`;
    }
    return null;
}
