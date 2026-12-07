import { NextResponse, type NextRequest } from "next/server";
import { Ratelimit } from "@upstash/ratelimit";
import type { Redis } from "@upstash/redis";
import { getRedis } from "@/lib/redis";
import { getPostBySlug } from "@/lib/posts";
import { lexicalSearch } from "@/lib/search";
import { hybridSearch, semanticSearchEnabled, type SearchHit } from "@/lib/semantic-search";

/**
 * GET /api/posts/search?lang=es&q=cómo controlo costos de agentes
 * Hybrid search (BM25 + embeddings when GEMINI_API_KEY is set). Each
 * semantic query costs one embedding call, so it is rate limited per IP;
 * over the limit the same request is answered with BM25 only.
 */

let ratelimit: Ratelimit | null = null;
function getRatelimit(redis: Redis): Ratelimit {
    ratelimit ??= new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(30, "60 s"), prefix: "rl:search" });
    return ratelimit;
}

export async function GET(request: NextRequest) {
    const { searchParams } = request.nextUrl;
    const lang = searchParams.get("lang") === "en" ? "en" : "es";
    const query = (searchParams.get("q") ?? "").trim().slice(0, 200);
    if (query.length < 2) return NextResponse.json({ results: [], mode: "lexical" });

    let allowSemantic = semanticSearchEnabled();
    const redis = getRedis();
    if (allowSemantic && redis) {
        // Vercel overwrites x-forwarded-for at the edge; behind other proxies this header is client-spoofable.
        const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "127.0.0.1";
        try {
            allowSemantic = (await getRatelimit(redis).limit(ip)).success;
        } catch {
            /* rate limiter unavailable: keep semantic on */
        }
    }

    const hits: SearchHit[] = allowSemantic
        ? await hybridSearch(query, lang)
        : lexicalSearch(query, lang, 8).map((r) => ({ slug: r.post.slug, score: r.score, mode: "lexical" as const }));

    const results = hits
        .map((hit) => getPostBySlug(hit.slug, lang))
        .filter((post): post is NonNullable<typeof post> => !!post)
        .map((post) => ({
            slug: post.slug,
            title: post.title,
            description: post.description,
            keyPoint: post.keyPoints?.[0],
            series: post.series?.name,
            date: post.date,
            readingTime: post.readingTime,
        }));

    return NextResponse.json(
        { results, mode: hits[0]?.mode ?? "lexical" },
        { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } }
    );
}
