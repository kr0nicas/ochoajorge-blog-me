import { guideToMarkdown } from "@/lib/flagship-guide-markdown";

export const dynamic = "force-static";

export function generateStaticParams() {
    return [{ lang: "es" }];
}

export function GET() {
    return new Response(guideToMarkdown(), {
        headers: {
            "Content-Type": "text/markdown; charset=utf-8",
            "Content-Disposition": 'attachment; filename="operar-agentes-ia-en-produccion.md"',
        },
    });
}
