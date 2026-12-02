/**
 * Editorial lines — the two recurring post types (frontmatter `type`).
 * Consumed by: lib/posts.ts, /[lang]/bitacora and /[lang]/radar, their RSS feeds, sitemap.
 */

export const EDITORIAL_LINE_IDS = ["bitacora", "radar"] as const;

export type EditorialLineId = (typeof EDITORIAL_LINE_IDS)[number];

export interface EditorialLineDef {
    id: EditorialLineId;
    /** Route segment, shared by both locales */
    route: string;
    name: { es: string; en: string };
    intro: { es: string; en: string };
}

export const EDITORIAL_LINES: Record<EditorialLineId, EditorialLineDef> = {
    bitacora: {
        id: "bitacora",
        route: "bitacora",
        name: { es: "Bitácora", en: "Build log" },
        intro: {
            es: "Lo que estoy construyendo, semana a semana: decisiones, resultados y lo que aprendí en el camino.",
            en: "What I am building, week by week: decisions, results and what I learned along the way.",
        },
    },
    radar: {
        id: "radar",
        route: "radar",
        name: { es: "Radar", en: "Radar" },
        intro: {
            es: "Novedades de IA y tecnología, explicadas por lo que importa: para qué sirven, cómo usarlas y sus límites.",
            en: "AI and technology news, explained by what matters: what it is for, how to use it and its limits.",
        },
    },
};

export function isEditorialLineId(value: unknown): value is EditorialLineId {
    return typeof value === "string" && (EDITORIAL_LINE_IDS as readonly string[]).includes(value);
}
