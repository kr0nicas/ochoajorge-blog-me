import { getAllPosts } from "./posts";
import { proseText } from "./post-markdown";
import { todayInPublishTimezone } from "./posts";
import type { PostWithContent } from "./types";

/**
 * Full-text relevance for search and related posts, server-side only.
 *
 * Each post becomes a weighted bag of normalized terms (title and key points
 * count more than body prose). Search ranks with BM25; related posts use
 * cosine similarity of TF-IDF vectors, so two posts match when they talk about
 * the same things, even with different tags. lib/semantic-search.ts adds
 * embeddings on top when an API key is configured.
 */

type Lang = "es" | "en";

const STOPWORDS = new Set(
    (
        "a al algo algunas algunos ante antes como con contra cual cuando de del desde donde dos el ella ellas ellos en entre era es esa ese eso esta este esto estos fue ha hay la las le les lo los mas me mi mis mucho muy nada ni no nos o otra otro para pero poco por porque que quien se sea ser si sin sobre son su sus tambien te tiene tienen todo todos tu un una uno unos y ya yo cómo qué cuál " +
        "an and are as at be been but by can do does for from has have how i if in into is it its just more my not of on or our so than that the their them then there these they this to too us was we what when where which who why will with you your"
    ).split(/\s+/)
);

/** Lowercase, strip accents, drop stopwords, and apply a light es/en stemmer. */
export function tokenize(text: string): string[] {
    return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .split(/[^a-z0-9]+/)
        .filter((t) => t.length > 1 && !STOPWORDS.has(t))
        .map(stem);
}

function stem(token: string): string {
    if (/^\d+$/.test(token) || token.length <= 3) return token;
    return token
        .replace(/(aciones|iciones|ciones)$/, "cion")
        .replace(/(mente)$/, "")
        .replace(/(ing|ed)$/, "")
        .replace(/(es|s)$/, "")
        .replace(/(cion|sion|tion)$/, "cion");
}

const FIELDS = ["title", "summary", "tags", "headings", "body"] as const;
type Field = (typeof FIELDS)[number];
/** Field boosts for BM25F and for the TF-IDF vectors used by related posts. */
const WEIGHTS: Record<Field, number> = { title: 3, summary: 2, tags: 2, headings: 1.5, body: 1 };

function headingsOf(content: string): string {
    return (content.match(/^#{2,4}\s+.+$/gm) ?? []).join(" ");
}

function fieldTexts(post: PostWithContent): Record<Field, string> {
    return {
        title: post.title,
        summary: `${post.description} ${(post.keyPoints ?? []).join(" ")}`,
        tags: `${post.tags.join(" ").replace(/-/g, " ")} ${post.series?.name ?? ""}`,
        headings: headingsOf(post.content),
        body: proseText(post.content),
    };
}

function countTerms(text: string): { counts: Map<string, number>; length: number } {
    const counts = new Map<string, number>();
    const tokens = tokenize(text);
    for (const t of tokens) counts.set(t, (counts.get(t) ?? 0) + 1);
    return { counts, length: tokens.length };
}

interface IndexedDoc {
    post: PostWithContent;
    fields: Record<Field, { counts: Map<string, number>; length: number }>;
    vector: Map<string, number>;
    norm: number;
}

interface Index {
    docs: IndexedDoc[];
    df: Map<string, number>;
    avgLength: Record<Field, number>;
}

const indexCache = new Map<string, Index>();

function buildIndex(lang: Lang): Index {
    const posts = getAllPosts(lang).filter((p) => !p.draft) as PostWithContent[];
    const docs: IndexedDoc[] = posts.map((post) => {
        const texts = fieldTexts(post);
        const fields = Object.fromEntries(FIELDS.map((f) => [f, countTerms(texts[f])])) as IndexedDoc["fields"];
        return { post, fields, vector: new Map(), norm: 0 };
    });

    const df = new Map<string, number>();
    for (const doc of docs) {
        const seen = new Set<string>();
        for (const f of FIELDS) for (const t of doc.fields[f].counts.keys()) seen.add(t);
        for (const t of seen) df.set(t, (df.get(t) ?? 0) + 1);
    }

    const n = docs.length || 1;
    for (const doc of docs) {
        const weighted = new Map<string, number>();
        for (const f of FIELDS) {
            for (const [t, c] of doc.fields[f].counts) weighted.set(t, (weighted.get(t) ?? 0) + c * WEIGHTS[f]);
        }
        let sum = 0;
        for (const [t, tf] of weighted) {
            // log(n/df): words present in every post ("agente", "ia") weigh zero.
            const w = Math.log(1 + tf) * Math.log(n / (df.get(t) ?? 1));
            doc.vector.set(t, w);
            sum += w * w;
        }
        doc.norm = Math.sqrt(sum) || 1;
    }

    const avgLength = Object.fromEntries(
        FIELDS.map((f) => [f, docs.reduce((s, d) => s + d.fields[f].length, 0) / n || 1])
    ) as Record<Field, number>;
    return { docs, df, avgLength };
}

/** Cached per locale and day, like getAllPosts (scheduled posts appear at midnight). */
function getIndex(lang: Lang): Index {
    if (process.env.NODE_ENV !== "production") return buildIndex(lang);
    const key = `${lang}:${todayInPublishTimezone()}`;
    let index = indexCache.get(key);
    if (!index) {
        for (const stale of indexCache.keys()) if (!stale.endsWith(todayInPublishTimezone())) indexCache.delete(stale);
        index = buildIndex(lang);
        indexCache.set(key, index);
    }
    return index;
}

export interface ScoredPost {
    post: PostWithContent;
    score: number;
}

/**
 * BM25F: term frequency is normalized and saturated per field, then fields
 * are combined with their boosts. A title match outweighs a word repeated
 * many times in a long body.
 */
export function lexicalSearch(query: string, lang: Lang, limit = 20): ScoredPost[] {
    const { docs, df, avgLength } = getIndex(lang);
    const terms = [...new Set(tokenize(query))];
    if (!terms.length) return [];
    const n = docs.length;
    const k1 = 1.2;
    const b = 0.75;
    return docs
        .map((doc) => {
            let score = 0;
            for (const term of terms) {
                const d = df.get(term) ?? 0;
                if (!d) continue;
                const idf = Math.log(1 + (n - d + 0.5) / (d + 0.5));
                // Saturate each field on its own, then add them with their boost:
                // a title match always adds on top of a body full of mentions.
                for (const f of FIELDS) {
                    const c = doc.fields[f].counts.get(term);
                    if (!c) continue;
                    const tf = c / (1 - b + (b * doc.fields[f].length) / avgLength[f]);
                    score += WEIGHTS[f] * idf * ((tf * (k1 + 1)) / (tf + k1));
                }
            }
            return { post: doc.post, score };
        })
        .filter((r) => r.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);
}

/**
 * Posts about the same things as `slug`, by TF-IDF cosine. At most one part
 * of the same series makes the list: the series index already links them all.
 */
export function relatedByTopic(slug: string, lang: Lang, limit = 3): ScoredPost[] {
    const { docs } = getIndex(lang);
    const current = docs.find((d) => d.post.slug === slug);
    if (!current) return [];
    const seriesName = current.post.series?.name;
    let sameSeries = 0;
    return docs
        .filter((d) => d.post.slug !== slug)
        .map((doc) => {
            let dot = 0;
            for (const [term, weight] of current.vector) {
                const other = doc.vector.get(term);
                if (other) dot += weight * other;
            }
            return { post: doc.post, score: dot / (current.norm * doc.norm) };
        })
        .sort((a, b) => b.score - a.score)
        .filter((r) => !seriesName || r.post.series?.name !== seriesName || sameSeries++ < 1)
        .slice(0, limit);
}

/** Text used to embed a post for semantic search (title, summary, headings). */
export function embeddingText(post: PostWithContent): string {
    return [post.title, post.description, ...(post.keyPoints ?? []), headingsOf(post.content).replace(/#+\s*/g, "")]
        .join("\n")
        .slice(0, 6000);
}

export function publishedPosts(lang: Lang): PostWithContent[] {
    return getIndex(lang).docs.map((d) => d.post);
}
