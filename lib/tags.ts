/**
 * Tag taxonomy — synonyms collapse into one canonical tag at parse time, so
 * listings, tag pages, feeds and the sitemap never split one topic in two.
 * Add an alias here instead of rewriting old frontmatter.
 */

export const TAG_ALIASES: Record<string, string> = {
    evaluacion: "evals",
    "llm-as-judge": "llm-como-juez",
    multiagente: "multi-agente",
    orquestacion: "multi-agente",
    governance: "gobernanza",
    "gobernanza-ia": "gobernanza",
    "observabilidad-sre": "observabilidad",
    devtools: "devex",
    "devex-tools": "devex",
    escala: "escalabilidad",
    "costos-llm": "costos",
    plataforma: "plataforma-ia",
    "arquitectura-limpia": "clean-architecture",
    ciberseguridad: "seguridad",
    // Tag of a post merged into orchestrator-worker-multi-agente-produccion.
    "trabajo-empresarial": "orchestrator-worker",
    "best-practices": "",
    guia: "",
};

/**
 * Tags dropped from the taxonomy (alias "") whose archive URL was public.
 * Their old /tags/{tag} page redirects here instead of returning a 404.
 */
export const RETIRED_TAG_REDIRECTS: Record<string, string> = {
    "best-practices": "ingenieria-software",
    guia: "agentes-ia",
};

/** Tags shown in the blog's tag cloud need at least this many posts. */
export const MIN_POSTS_PER_LISTED_TAG = 2;

export function normalizeTag(tag: string): string {
    const clean = tag.trim().toLowerCase();
    return clean in TAG_ALIASES ? TAG_ALIASES[clean] : clean;
}

export function normalizeTags(raw: unknown): string[] {
    if (!Array.isArray(raw)) return [];
    const tags = raw.map((tag) => normalizeTag(String(tag))).filter(Boolean);
    return [...new Set(tags)];
}

/**
 * Minimum posts a tag archive needs to be indexed and listed in the sitemap.
 * A tag page with one post is a near-duplicate of that post: Google crawls it
 * and leaves it out ("Crawled - currently not indexed"), so it is served with
 * noindex,follow instead.
 */
export const MIN_POSTS_PER_INDEXED_TAG = 2;
