import { serializeJsonLd } from "@/lib/structured-data";

/** Renders a schema.org object or graph. Builders live in lib/structured-data.ts. */
export function JsonLd({ schema }: { schema: Record<string, unknown> }) {
    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
        />
    );
}
