import { createHash } from "crypto";
import { getRedis } from "./redis";
import { embeddingText, lexicalSearch, publishedPosts, type ScoredPost } from "./search";

/**
 * Semantic search: embeddings (Gemini gemini-embedding-001) fused with BM25.
 *
 * - Enabled only when GEMINI_API_KEY is set; otherwise search is lexical only.
 * - Post vectors are computed once per content hash and cached in Upstash
 *   Redis (when configured) and in memory, so a deploy re-embeds only what
 *   changed. A query costs one embedding call.
 * - Any failure (quota, network) falls back to BM25: search never breaks.
 */

type Lang = "es" | "en";

const MODEL = "gemini-embedding-001";
const DIMENSIONS = 768;
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}`;

const memory = new Map<string, number[]>();
const queryMemory = new Map<string, number[]>();

export function semanticSearchEnabled(): boolean {
    return Boolean(process.env.GEMINI_API_KEY);
}

function normalize(vector: number[]): number[] {
    const norm = Math.sqrt(vector.reduce((s, v) => s + v * v, 0)) || 1;
    return vector.map((v) => v / norm);
}

async function embedBatch(texts: string[], taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY"): Promise<number[][]> {
    const response = await fetch(`${ENDPOINT}:batchEmbedContents`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY ?? "" },
        body: JSON.stringify({
            requests: texts.map((text) => ({
                model: `models/${MODEL}`,
                content: { parts: [{ text }] },
                taskType,
                outputDimensionality: DIMENSIONS,
            })),
        }),
        signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`embeddings ${response.status}`);
    const data = (await response.json()) as { embeddings: Array<{ values: number[] }> };
    // Truncated (768-d) Gemini vectors are not unit length: normalize for cosine.
    return data.embeddings.map((e) => normalize(e.values));
}

async function postVectors(lang: Lang): Promise<Array<{ slug: string; vector: number[] }>> {
    const posts = publishedPosts(lang);
    const keys = posts.map((post) => {
        const hash = createHash("sha1").update(embeddingText(post)).digest("hex").slice(0, 16);
        return `emb:${MODEL}:${DIMENSIONS}:${lang}:${post.slug}:${hash}`;
    });

    const redis = getRedis();
    const missing = keys.filter((key) => !memory.has(key));
    if (redis && missing.length) {
        const stored = await redis.mget<(number[] | null)[]>(...missing);
        stored.forEach((vector, i) => {
            if (Array.isArray(vector)) memory.set(missing[i], vector);
        });
    }

    const toEmbed = posts.map((post, i) => ({ post, key: keys[i] })).filter(({ key }) => !memory.has(key));
    for (let i = 0; i < toEmbed.length; i += 100) {
        const chunk = toEmbed.slice(i, i + 100);
        const vectors = await embedBatch(chunk.map(({ post }) => embeddingText(post)), "RETRIEVAL_DOCUMENT");
        chunk.forEach(({ key }, j) => memory.set(key, vectors[j]));
        if (redis) {
            const pipeline = redis.pipeline();
            chunk.forEach(({ key }, j) => pipeline.set(key, vectors[j], { ex: 60 * 60 * 24 * 90 }));
            await pipeline.exec();
        }
    }

    return posts.map((post, i) => ({ slug: post.slug, vector: memory.get(keys[i]) ?? [] }));
}

async function queryVector(query: string): Promise<number[]> {
    const key = query.toLowerCase().trim();
    const cached = queryMemory.get(key);
    if (cached) return cached;
    const [vector] = await embedBatch([query], "RETRIEVAL_QUERY");
    if (queryMemory.size > 500) queryMemory.clear();
    queryMemory.set(key, vector);
    return vector;
}

export interface SearchHit {
    slug: string;
    score: number;
    mode: "semantic" | "lexical";
}

/**
 * Hybrid search with reciprocal rank fusion of BM25 and embedding similarity.
 * A semantic match below MIN_SIMILARITY is ignored so unrelated posts do not
 * show up for nonsense queries.
 */
export async function hybridSearch(query: string, lang: Lang, limit = 8): Promise<SearchHit[]> {
    const lexical = lexicalSearch(query, lang, 30);
    const lexicalHits = (results: ScoredPost[]): SearchHit[] =>
        results.slice(0, limit).map((r) => ({ slug: r.post.slug, score: r.score, mode: "lexical" as const }));

    if (!semanticSearchEnabled()) return lexicalHits(lexical);

    try {
        const [q, docs] = await Promise.all([queryVector(query), postVectors(lang)]);
        const MIN_SIMILARITY = 0.55;
        const semantic = docs
            .map(({ slug, vector }) => ({ slug, sim: vector.reduce((s, v, i) => s + v * (q[i] ?? 0), 0) }))
            .filter((d) => d.sim >= MIN_SIMILARITY)
            .sort((a, b) => b.sim - a.sim)
            .slice(0, 30);

        const K = 60;
        const fused = new Map<string, number>();
        semantic.forEach((d, rank) => fused.set(d.slug, (fused.get(d.slug) ?? 0) + 1 / (K + rank + 1)));
        lexical.forEach((r, rank) => fused.set(r.post.slug, (fused.get(r.post.slug) ?? 0) + 1 / (K + rank + 1)));

        return [...fused.entries()]
            .sort((a, b) => b[1] - a[1])
            .slice(0, limit)
            .map(([slug, score]) => ({ slug, score, mode: "semantic" as const }));
    } catch (error) {
        console.error("[search] semantic search failed, using lexical:", error);
        return lexicalHits(lexical);
    }
}
