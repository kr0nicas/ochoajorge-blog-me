import { buildLlmsTxt } from "@/lib/llms";

// Rebuilt with the site (and by the daily rebuild that releases scheduled posts).
export const dynamic = "force-static";

export function GET() {
    return new Response(buildLlmsTxt(), {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
}
