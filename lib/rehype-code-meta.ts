/**
 * Rehype plugin: copies the code fence meta (```python title="worker.py")
 * onto the <pre> element as data attributes so the MDX `pre` override
 * (Terminal) can render a titled terminal window.
 *
 * Must run BEFORE rehype-highlight (which rewrites the <code> children).
 */

interface HastElement {
    type: string;
    tagName?: string;
    children?: HastElement[];
    data?: { meta?: string };
    properties?: Record<string, unknown>;
}

const TITLE_RE = /(?:title|filename)="([^"]+)"/;
// ```ts {2,5-7} → highlight lines 2, 5, 6 and 7
const HIGHLIGHT_RE = /\{([\d,\s-]+)\}/;
const LINE_NUMBERS_RE = /\bshowLineNumbers\b/;
const LANG_RE = /language-(\S+)/;

function extractLanguage(code: HastElement): string | undefined {
    const className = code.properties?.className;
    const classes = Array.isArray(className) ? className.map(String) : [String(className ?? "")];
    for (const cls of classes) {
        const match = LANG_RE.exec(cls);
        if (match) return match[1];
    }
    return undefined;
}

function visit(node: HastElement): void {
    if (node.tagName === "pre" && node.children) {
        const code = node.children.find((child) => child.tagName === "code");
        if (code) {
            const meta = code.data?.meta ?? "";
            const title = TITLE_RE.exec(meta)?.[1];
            const language = extractLanguage(code);
            const highlight = HIGHLIGHT_RE.exec(meta)?.[1].replace(/\s+/g, "");
            node.properties = {
                ...node.properties,
                ...(title ? { dataTitle: title } : {}),
                ...(language ? { dataLanguage: language } : {}),
                ...(highlight ? { dataHighlight: highlight } : {}),
                ...(LINE_NUMBERS_RE.test(meta) ? { dataLineNumbers: "" } : {}),
            };
        }
    }
    for (const child of node.children ?? []) visit(child);
}

export function rehypeCodeMeta() {
    return (tree: HastElement) => {
        visit(tree);
    };
}

/* ── Line wrapping (runs AFTER rehype-highlight) ─────────────────────── */

function parseRanges(spec: string): Set<number> {
    const lines = new Set<number>();
    for (const part of spec.split(",")) {
        const [start, end] = part.split("-").map((n) => parseInt(n, 10));
        if (Number.isNaN(start)) continue;
        for (let n = start; n <= (Number.isNaN(end) || end === undefined ? start : end); n++) lines.add(n);
    }
    return lines;
}

/**
 * Split a highlighted tree into lines. highlight.js spans can cross line
 * breaks (multi-line strings, comments), so each span is cloned into every
 * line it touches.
 */
function splitLines(nodes: HastElement[], ancestors: HastElement[] = [], lines: HastElement[][] = [[]]): HastElement[][] {
    const wrap = (leaf: HastElement): HastElement =>
        ancestors.reduceRight<HastElement>(
            (child, parent) => ({ ...parent, children: [child] }),
            leaf
        );
    for (const node of nodes) {
        if (node.type === "text") {
            const parts = String((node as unknown as { value: string }).value).split("\n");
            parts.forEach((part, index) => {
                if (index > 0) lines.push([]);
                if (part) lines[lines.length - 1].push(wrap({ type: "text", value: part } as unknown as HastElement));
            });
        } else if (node.type === "element") {
            splitLines(node.children ?? [], [...ancestors, { ...node, children: [] }], lines);
        }
    }
    return lines;
}

function wrapLines(node: HastElement): void {
    if (node.tagName === "pre" && node.children) {
        const code = node.children.find((child) => child.tagName === "code");
        if (code?.children) {
            const lines = splitLines(code.children);
            // A fence always ends with a newline: drop the trailing empty line.
            if (lines.length > 1 && lines[lines.length - 1].length === 0) lines.pop();
            const highlighted = parseRanges(String(node.properties?.dataHighlight ?? ""));
            code.children = lines.flatMap((children, index) => {
                const line: HastElement = {
                    type: "element",
                    tagName: "span",
                    properties: {
                        className: ["code-line"],
                        ...(highlighted.has(index + 1) ? { dataHighlighted: "" } : {}),
                    },
                    children,
                };
                return index < lines.length - 1 ? [line, { type: "text", value: "\n" } as unknown as HastElement] : [line];
            });
        }
        return;
    }
    for (const child of node.children ?? []) wrapLines(child);
}

/**
 * Rehype plugin: wraps each code line in <span class="code-line"> so lines can
 * be highlighted (```ts {2,4-6}) and numbered (```ts showLineNumbers) in CSS.
 * Must run AFTER rehype-highlight.
 */
export function rehypeCodeLines() {
    return (tree: HastElement) => {
        wrapLines(tree);
    };
}
