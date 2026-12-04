import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkMdx from "remark-mdx";
import remarkGfm from "remark-gfm";
import remarkStringify from "remark-stringify";
import { DIAGRAMS, isDiagramId } from "./diagrams";

/**
 * Converts a post's MDX body into plain Markdown that any reader (human or
 * LLM) can consume without our React components. Custom components become
 * their Markdown equivalent: Callout → blockquote, ComparisonTable → GFM
 * table, Steps/Step → bold title + body, CodeComparison → two code blocks,
 * FileTree → code block, Diagram → blockquote with its text description. Unknown components are unwrapped.
 *
 * Server-only: these packages are already in the tree through next-mdx-remote
 * and never reach the client bundle.
 */

/* ── Minimal mdast types (the full ones live in @types/mdast) ───────── */

interface EstreeNode {
    type: string;
    [key: string]: unknown;
}

interface JsxAttribute {
    type: "mdxJsxAttribute" | "mdxJsxExpressionAttribute";
    name?: string;
    value?: string | null | { type: string; value: string; data?: { estree?: EstreeNode } };
}

interface MdNode {
    type: string;
    name?: string | null;
    value?: string;
    lang?: string | null;
    depth?: number;
    align?: Array<"left" | "right" | "center" | null>;
    attributes?: JsxAttribute[];
    children?: MdNode[];
}

/* ── Literal evaluation of JSX attribute expressions ─────────────────── */

function evaluateLiteral(node: EstreeNode | undefined): unknown {
    if (!node) return undefined;
    switch (node.type) {
        case "Program": {
            const body = node.body as EstreeNode[];
            return evaluateLiteral(body[0]);
        }
        case "ExpressionStatement":
            return evaluateLiteral(node.expression as EstreeNode);
        case "Literal":
            return node.value;
        case "TemplateLiteral": {
            const quasis = node.quasis as Array<{ value: { cooked: string } }>;
            return quasis.map((q) => q.value.cooked).join("");
        }
        case "ArrayExpression":
            return (node.elements as EstreeNode[]).map((el) => evaluateLiteral(el));
        case "ObjectExpression": {
            const result: Record<string, unknown> = {};
            for (const prop of node.properties as EstreeNode[]) {
                if (prop.type !== "Property") continue;
                const key = prop.key as EstreeNode;
                const name = key.type === "Identifier" ? (key.name as string) : String(key.value);
                result[name] = evaluateLiteral(prop.value as EstreeNode);
            }
            return result;
        }
        case "UnaryExpression":
            return node.operator === "-" ? -(evaluateLiteral(node.argument as EstreeNode) as number) : undefined;
        default:
            return undefined;
    }
}

function getAttribute(node: MdNode, name: string): unknown {
    const attr = node.attributes?.find((a) => a.type === "mdxJsxAttribute" && a.name === name);
    if (!attr) return undefined;
    const value = attr.value;
    if (value === null || value === undefined) return true;
    if (typeof value === "string") return parseJsonish(value);
    const evaluated = evaluateLiteral(value.data?.estree);
    // Some posts pass JSON as a string expression: headers={'["a","b"]'}
    return typeof evaluated === "string" ? parseJsonish(evaluated) : evaluated;
}

/** Some posts pass arrays and objects as JSON strings: headers='["a","b"]'. */
function parseJsonish(value: string): unknown {
    if (!/^\s*[[{]/.test(value)) return value;
    try {
        return JSON.parse(value);
    } catch {
        return value;
    }
}

/* ── Node builders ───────────────────────────────────────────────────── */

const text = (value: string): MdNode => ({ type: "text", value });
const strong = (value: string): MdNode => ({ type: "strong", children: [text(value)] });
const paragraph = (...children: MdNode[]): MdNode => ({ type: "paragraph", children });
const code = (value: string, lang?: string): MdNode => ({ type: "code", lang: lang ?? null, value: dedent(value) });

function dedent(value: string): string {
    const lines = value.replace(/^\n+|\s+$/g, "").split("\n");
    const indents = lines.filter((l) => l.trim()).map((l) => /^\s*/.exec(l)?.[0].length ?? 0);
    const min = indents.length ? Math.min(...indents) : 0;
    return lines.map((l) => l.slice(min)).join("\n");
}

function cellText(value: unknown): MdNode {
    return { type: "tableCell", children: [text(String(value ?? ""))] };
}

const CALLOUT_LABELS: Record<string, { es: string; en: string }> = {
    note: { es: "Nota", en: "Note" },
    info: { es: "Información", en: "Info" },
    tip: { es: "Tip", en: "Tip" },
    warning: { es: "Atención", en: "Warning" },
    danger: { es: "Peligro", en: "Danger" },
    success: { es: "Clave", en: "Key point" },
};

/* ── Component → Markdown transforms ─────────────────────────────────── */

function transformJsx(node: MdNode, lang: "es" | "en"): MdNode[] {
    const children = transformChildren(node.children ?? [], lang);

    switch (node.name) {
        case "Callout": {
            const type = String(getAttribute(node, "type") ?? "note");
            const title = getAttribute(node, "title");
            const label = typeof title === "string" ? title : CALLOUT_LABELS[type]?.[lang] ?? "Nota";
            return [{ type: "blockquote", children: [paragraph(strong(label)), ...children] }];
        }
        case "Steps":
            return children;
        case "Step": {
            const title = getAttribute(node, "title");
            return [...(typeof title === "string" ? [paragraph(strong(title))] : []), ...children];
        }
        case "ComparisonTable": {
            const headers = getAttribute(node, "headers");
            const rows = getAttribute(node, "rows");
            if (!Array.isArray(headers) || !Array.isArray(rows)) return children;
            return [
                {
                    type: "table",
                    align: headers.map(() => null),
                    children: [
                        { type: "tableRow", children: headers.map(cellText) },
                        ...rows
                            .filter((row): row is unknown[] => Array.isArray(row))
                            .map((row) => ({ type: "tableRow", children: row.map(cellText) })),
                    ],
                },
            ];
        }
        case "CodeComparison": {
            const out: MdNode[] = [];
            for (const key of ["before", "after"]) {
                const side = getAttribute(node, key) as { label?: string; code?: string; language?: string } | undefined;
                if (!side || typeof side !== "object") continue;
                if (side.label) out.push(paragraph(strong(side.label)));
                if (side.code) out.push(code(side.code, side.language));
            }
            return out;
        }
        case "FileTree": {
            const title = getAttribute(node, "title");
            const tree = (node.children ?? [])
                .flatMap((child) => (child.type === "mdxFlowExpression" ? [child] : child.children ?? []))
                .map((child) => (child.type === "mdxFlowExpression" || child.type === "mdxTextExpression" ? child.value ?? "" : ""))
                .join("\n")
                .trim()
                .replace(/^`|`$/g, "");
            return [
                ...(typeof title === "string" ? [paragraph(strong(title))] : []),
                code(tree.replace(/\s*\[highlight\]/g, "")),
            ];
        }
        case "Diagram": {
            const id = String(getAttribute(node, "id") ?? "");
            if (!isDiagramId(id)) return [];
            const { title, description } = DIAGRAMS[id];
            const caption = getAttribute(node, "caption");
            const label = lang === "es" ? "Diagrama" : "Diagram";
            return [
                {
                    type: "blockquote",
                    children: [
                        paragraph(strong(`${label}: ${title}.`), text(` ${description}`)),
                        ...(typeof caption === "string" ? [paragraph(text(caption))] : []),
                    ],
                },
            ];
        }
        default:
            return children;
    }
}

function transformChildren(nodes: MdNode[], lang: "es" | "en"): MdNode[] {
    const out: MdNode[] = [];
    for (const node of nodes) {
        if (node.type === "mdxjsEsm" || node.type === "mdxFlowExpression" || node.type === "mdxTextExpression") continue;
        if (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") {
            out.push(...transformJsx(node, lang));
            continue;
        }
        if (node.children) node.children = transformChildren(node.children, lang);
        out.push(node);
    }
    return out;
}

/**
 * Turn an MDX body into portable Markdown. Falls back to the raw source if the
 * MDX does not parse, so the endpoint never 500s on a malformed post.
 */
export function mdxToMarkdown(source: string, lang: "es" | "en"): string {
    try {
        const processor = unified().use(remarkParse).use(remarkMdx).use(remarkGfm);
        const tree = processor.runSync(processor.parse(source)) as unknown as MdNode;
        tree.children = transformChildren(tree.children ?? [], lang);
        return unified()
            .use(remarkGfm)
            .use(remarkStringify, { bullet: "-", fences: true, rule: "-" })
            .stringify(tree as never)
            .trim();
    } catch {
        return source.trim();
    }
}

/**
 * Plain text of a post body without code, JSX tags, or Markdown syntax. Used
 * for word counts and reading time.
 */
export function proseText(source: string): string {
    return source
        .replace(/```[\s\S]*?```/g, " ")
        .replace(/`[^`]*`/g, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
        .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/[#>*_|~-]+/g, " ");
}

/** Lines of code across all fenced blocks (readers skim code more slowly than prose). */
export function codeLineCount(source: string): number {
    const blocks = source.match(/```[\s\S]*?```/g) ?? [];
    return blocks.reduce((sum, block) => sum + Math.max(0, block.split("\n").length - 2), 0);
}

const WORDS_PER_MINUTE = { es: 200, en: 230 } as const;
const CODE_LINES_PER_MINUTE = 80; // readers skim code: ~0.75 s per line

/**
 * Reading time that reflects what a reader actually does: prose at a
 * language-specific pace and code at a slower, line-based pace. Raw MDX word
 * counts inflate it with JSX props and undercount the time spent on code.
 */
export function computeReadingStats(source: string, lang: "es" | "en"): { minutes: number; words: number } {
    const words = proseText(source).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
    const minutes = words / WORDS_PER_MINUTE[lang] + codeLineCount(source) / CODE_LINES_PER_MINUTE;
    return { minutes: Math.max(1, Math.round(minutes)), words };
}
