import { useId } from "react";
import { DIAGRAMS, isDiagramId } from "@/lib/diagrams";
import { DRAWINGS } from "./drawings";
import { ArrowMarkers } from "./primitives";

/**
 * <Diagram id="hexagonal-ports" caption="..." /> in MDX.
 *
 * Server-rendered inline SVG: no JS, themed by CSS variables, readable by
 * screen readers through <title>/<desc>. The drawing is in drawings.tsx and
 * the text alternative in lib/diagrams.ts (also used by the .md view).
 */
export function Diagram({ id, caption }: { id: string; caption?: string }) {
    const uid = useId().replace(/:/g, "");
    if (!isDiagramId(id)) {
        if (process.env.NODE_ENV !== "production") throw new Error(`Unknown diagram id "${id}"`);
        return null;
    }
    const meta = DIAGRAMS[id];
    const drawing = DRAWINGS[id];
    const markerId = `dg-${uid}`;
    return (
        <figure className="dg-figure not-prose">
            <div className="dg-scroll" tabIndex={0} role="group" aria-label={meta.title}>
                <svg
                    viewBox={`0 0 ${drawing.width} ${drawing.height}`}
                    width={drawing.width}
                    height={drawing.height}
                    role="img"
                    aria-labelledby={`${markerId}-t ${markerId}-d`}
                    className="dg"
                    style={{ minWidth: Math.min(drawing.width, 560) }}
                >
                    <title id={`${markerId}-t`}>{meta.title}</title>
                    <desc id={`${markerId}-d`}>{meta.description}</desc>
                    <ArrowMarkers id={markerId} />
                    {drawing.render(markerId)}
                </svg>
            </div>
            {caption && <figcaption className="dg-caption">{caption}</figcaption>}
        </figure>
    );
}
