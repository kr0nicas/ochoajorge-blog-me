/**
 * Hand-drawn SVG diagram primitives. Colors come from CSS classes (.dg-*) in
 * globals.css, so every diagram follows the light/dark theme without JS.
 *
 * Tones carry meaning, the same in every diagram:
 * - brand (blue): the core, what stays stable.
 * - accent (orange): the critical point (the contract, the isolation boundary,
 *   the place a failure is stopped). Orange is used for strokes and fills only;
 *   text stays in the text colors to keep AA contrast.
 * - neutral: everything else.
 */

export type Tone = "neutral" | "brand" | "accent" | "muted";
export type Point = [number, number];

export function ArrowMarkers({ id }: { id: string }) {
    const marker = (tone: Tone) => (
        <marker
            key={tone}
            id={`${id}-${tone}`}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
        >
            <path d="M0 0 L10 5 L0 10 z" className={`dg-head dg-head--${tone}`} />
        </marker>
    );
    return <defs>{(["neutral", "brand", "accent", "muted"] as Tone[]).map(marker)}</defs>;
}

interface BoxProps {
    x: number;
    y: number;
    w: number;
    h: number;
    title?: string;
    sub?: string;
    /** Extra lines in monospace, under the title (method lists, ids). */
    mono?: string[];
    tone?: Tone;
    dashed?: boolean;
    pill?: boolean;
    /** Text block alignment inside the box. */
    align?: "center" | "top";
}

export function Box({ x, y, w, h, title, sub, mono = [], tone = "neutral", dashed, pill, align = "center" }: BoxProps) {
    const blockHeight = (title ? 18 : 0) + (sub ? 16 : 0) + mono.length * 16;
    let cursor = align === "top" ? y + 24 : y + h / 2 - blockHeight / 2 + 13;
    const cx = x + w / 2;
    const lines: React.ReactNode[] = [];
    if (title) {
        lines.push(
            <text key="t" x={cx} y={cursor} className="dg-title" textAnchor="middle">
                {title}
            </text>
        );
        cursor += sub ? 17 : 18;
    }
    if (sub) {
        lines.push(
            <text key="s" x={cx} y={cursor} className="dg-sub" textAnchor="middle">
                {sub}
            </text>
        );
        cursor += 18;
    }
    mono.forEach((line, i) =>
        lines.push(
            <text key={`m${i}`} x={cx} y={cursor + i * 16} className="dg-mono" textAnchor="middle">
                {line}
            </text>
        )
    );
    return (
        <g className={`dg-box dg-box--${tone}`}>
            <rect
                x={x}
                y={y}
                width={w}
                height={h}
                rx={pill ? h / 2 : 10}
                strokeDasharray={dashed ? "5 4" : undefined}
            />
            {lines}
        </g>
    );
}

interface ArrowProps {
    points: Point[];
    tone?: Tone;
    dashed?: boolean;
    label?: string;
    /** Where the label goes; defaults to the middle of the longest segment. */
    labelAt?: Point;
    labelAnchor?: "start" | "middle" | "end";
    markerId: string;
    /** Draw a head at the start too. */
    both?: boolean;
}

export function Arrow({ points, tone = "neutral", dashed, label, labelAt, labelAnchor = "middle", markerId, both }: ArrowProps) {
    const d = points.map(([px, py], i) => `${i ? "L" : "M"}${px} ${py}`).join(" ");
    let at = labelAt;
    if (label && !at) {
        let best = 0;
        for (let i = 1; i < points.length; i++) {
            const [ax, ay] = points[i - 1];
            const [bx, by] = points[i];
            const len = Math.hypot(bx - ax, by - ay);
            if (len > best) {
                best = len;
                at = [(ax + bx) / 2 + (ax === bx ? 8 : 0), (ay + by) / 2 + (ay === by ? -6 : 4)];
            }
        }
    }
    return (
        <g className={`dg-arrow dg-arrow--${tone}`}>
            <path
                d={d}
                strokeDasharray={dashed ? "5 4" : undefined}
                markerEnd={`url(#${markerId}-${tone})`}
                markerStart={both ? `url(#${markerId}-${tone})` : undefined}
            />
            {label && at && (
                <text x={at[0]} y={at[1]} className="dg-label" textAnchor={labelAnchor}>
                    {label}
                </text>
            )}
        </g>
    );
}

export function Label({
    x,
    y,
    children,
    tone = "neutral",
    anchor = "start",
    kind = "caps",
}: {
    x: number;
    y: number;
    children: string;
    tone?: Tone;
    anchor?: "start" | "middle" | "end";
    kind?: "caps" | "label" | "sub" | "title";
}) {
    return (
        <text x={x} y={y} textAnchor={anchor} className={`dg-${kind} dg-${kind}--${tone}`}>
            {children}
        </text>
    );
}
