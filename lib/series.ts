/**
 * Editorial metadata for long series: a reader-facing summary and thematic
 * blocks that group the parts on the series page and in the in-post index.
 *
 * Keyed by the exact `series.name` used in frontmatter. Blocks list post
 * slugs (not part numbers) so renumbering by date never reshuffles them.
 * A published part missing from every block lands in a trailing
 * "latest installments" block, so new posts always show up.
 */

import { getPostsBySeries } from "./posts";
import type { Post } from "./types";

type Locale = "es" | "en";

interface SeriesBlockDef {
    title: string;
    description: string;
    slugs: string[];
}

interface SeriesDef {
    summary: string;
    blocks?: SeriesBlockDef[];
}

export interface SeriesBlock {
    title: string;
    description?: string;
    posts: Post[];
}

export interface SeriesNavigation {
    name: string;
    total: number;
    position: number;
    previous?: Post;
    next?: Post;
}

const SERIES: Record<Locale, Record<string, SeriesDef>> = {
    es: {
        "Construyendo con IA: Lo que nadie te dice": {
            summary:
                "Lo que pasa cuando la IA entra al código y a la operación de verdad: deuda que se acumula sin verse, gobernanza que hay que imponer y casos de empresas que ya corren agentes en producción, con sus números y sus tropiezos.",
            blocks: [
                {
                    title: "Construir con IA sin perder el control",
                    description:
                        "El punto de partida: la deuda de la caja negra, el orden que la contiene y qué pasa cuando un agente rompe todo.",
                    slugs: [
                        "construyendo-con-ia-parte-1-caja-negra-black-box-problem",
                        "construyendo-con-ia-parte-2-el-orden-que-me-salvo",
                        "construyendo-con-ia-parte-3-cuando-el-agente-rompe-todo",
                        "deuda-tecnica-en-la-era-de-la-ia-mitos-y-realidades",
                        "construir-software-seguro-con-llms-el-frontier-de-agosto-2026",
                        "ai-native-seo-preparando-tu-blog-para-la-era-de-los-agentes",
                        "claude-opus-48-el-puente-hacia-mythos-y-el-futuro-del-agentic-coding",
                    ],
                },
                {
                    title: "MCP y herramientas para agentes",
                    description:
                        "Cómo darle herramientas a un agente con contratos claros, desde el protocolo hasta los gateways en producción.",
                    slugs: [
                        "mcp-como-contrato-entre-agentes",
                        "mcp-en-produccion-patrones-de-integracion-real",
                        "snyk-assist-un-runtime-muchas-puertas-y-85-de-sesiones-sin-ticket",
                        "eon-y-el-mcp-gateway-de-2-dias-a-2-minutos-para-humanos-y-agentes",
                    ],
                },
                {
                    title: "Operar agentes: calidad, evaluación y costo",
                    description:
                        "Evals, jueces, harness y ruteo: lo que mantiene a un agente confiable y barato una vez que está en producción.",
                    slugs: [
                        "state-farm-llm-como-juez-para-monitorear-agentes-ia-en-produccion",
                        "mondaycom-el-harness-que-hace-confiable-a-un-agente-en-produccion",
                        "evals-de-agentes-en-9-etapas-como-aws-atrapa-respuestas-fluidas-pero-incorrectas",
                        "10000-agentes-en-produccion-como-una-fortune-500-bajo-el-costo-por-hora-de-180-a-034",
                        "ruteo-en-cascada-para-agentes-el-70-por-ciento-de-u-mobile-que-nunca-toca-un-llm",
                        "shopify-sidekick-el-bucle-de-aprendizaje-continuo-que-reduce-costos-96",
                        "meta-agentes-ia-que-recuperan-megavatios-de-performance-a-hiperescala",
                    ],
                },
                {
                    title: "Agentes en la empresa: gobernanza y casos a escala",
                    description:
                        "Compliance, juicio humano, datos y plataformas: cómo lo resuelven organizaciones grandes cuando los agentes dejan de ser un piloto.",
                    slugs: [
                        "governance-a-escala-kpmg-despliega-276000-agentes-ia-con-microsoft-agent-365",
                        "agentes-ia-en-produccion-la-infraestructura-dedicada-de-stripe-para-compliance-financiero",
                        "agentes-ia-en-klarna-3-capas-de-juicio-y-el-humano-bajo-demanda",
                        "spotify-xirp-y-portal-36000-sesiones-de-agentes-sin-vendor-lock-in",
                        "ibm-agentes-en-produccion-la-fabrica-de-datos-que-nadie-dibuja",
                        "google-ai-agent-clinic-5-lecciones-al-refactorizar-un-monolito-a-un-agente-de-produccion",
                        "trane-60x-mas-rapido-para-obtener-insights-de-edificios-con-amazon-bedrock-agentcore",
                        "sps-commerce-la-fabrica-de-software-que-proceso-500-tickets-con-cero-incidentes",
                        "mufg-ontologia-y-grafos-de-conocimiento-para-cortar-90-del-trabajo-de-flujogramas",
                        "github-seis-capas-del-sistema-de-ingenieria-agentica-nativa",
                    ],
                },
            ],
        },
        "Arquitectura de Software Avanzada": {
            summary:
                "Decisiones de arquitectura con contexto: cuándo un patrón ayuda y cuándo estorba, y cómo diseñan, aseguran y miden sus plataformas de agentes los equipos que ya las tienen en producción.",
            blocks: [
                {
                    title: "Fundamentos de diseño",
                    description:
                        "Hexagonal, Repository, SOLID y multi-tenancy aplicados con criterio, incluido el encaje de agentes en ese diseño.",
                    slugs: [
                        "hexagonal-architecture-python-fastapi",
                        "building-multitenant-erp-clean-architecture",
                        "solid-en-microservicios-cuando-aplicar-y-cuando-es-excesivo",
                        "patron-repository-en-python-con-fastapi-guia-completa",
                        "go-para-backend-de-agentes-por-que-y-cuando",
                        "arquitectura-hexagonal-agentes-ia-patrones-mcp",
                    ],
                },
                {
                    title: "Seguridad, aislamiento y resiliencia",
                    description:
                        "Defensa en capas, fallas que hay que asumir y cómo aislar tenants cuando el que actúa es un agente.",
                    slugs: [
                        "hacking-blanco-arquitectura-software-defensas-capas-cloud-first",
                        "el-agente-que-escapo-lecciones-del-breach-de-openai-contra-medicare",
                        "agentes-tolerantes-a-fallas-7-patrones-de-sistemas-distribuidos-que-ningun-prompt-reemplaza",
                        "agentes-multi-tenant-silo-pool-o-bridge-y-por-que-axonius-eligio-silo",
                    ],
                },
                {
                    title: "Plataformas de agentes en la empresa",
                    description:
                        "Cómo equipos de ingeniería grandes montan una plataforma compartida para que cada agente nuevo no empiece de cero.",
                    slugs: [
                        "innova-ia-integrar-agentes-arquitecturas-enterprise-sin-romper-stack",
                        "agentes-de-ingenieria-autonomos-como-mondaycom-corre-morphex-en-produccion",
                        "plataforma-de-agentes-en-doordash-llm-gateway-mcp-y-evals-a-2000-diarios",
                        "duolingo-plataforma-de-agentes-lista-para-produccion-en-10-minutos",
                        "toyota-deep-agents-y-langsmith-de-6-meses-a-4-dias-por-agente",
                        "wood-mackenzie-apex-la-plataforma-compartida-que-saca-a-los-agentes-del-purgatorio-poc",
                        "postman-agent-mode-para-40-millones-de-desarrolladores-con-amazon-bedrock",
                        "bayer-ade-22-agentes-especialistas-y-las-5-decisiones-que-no-estaban-en-el-prompt",
                        "ai-sdlc-en-verisk-5-agentes-sin-orquestador-y-un-humano-en-cada-frontera",
                    ],
                },
                {
                    title: "Datos, observabilidad y medición",
                    description:
                        "Búsqueda vectorial, grafos, trazas y ROI: cómo se ve y se mide lo que hacen los agentes.",
                    slugs: [
                        "innova-ia-produccion-monitorabilidad-observabilidad-sistemas-multi-agente",
                        "yahoo-seller-agent-graph-technologies-para-decision-autonoma-con-gobernanza",
                        "agentic-ai-operacional-con-pgvector-la-arquitectura-de-unacem-sobre-watsonx-orchestrate",
                        "gitlab-duo-y-el-roi-de-la-ia-como-medir-lo-que-los-agentes-aportan-al-sdlc",
                        "cornerstone-orion-ai-13-agentes-que-bajaron-el-diagnostico-de-bases-de-datos-de-45-a-10-minutos",
                        "notion-busqueda-vectorial-a-escala-de-millones-de-workspaces",
                    ],
                },
            ],
        },
        "Dotfiles como software de producción": {
            summary:
                "Tratar la configuración del entorno de desarrollo como un producto: instalable en cualquier máquina, probado en CI y con un historial de cambios confiable.",
        },
    },
    en: {
        "Building with AI: What No One Tells You": {
            summary:
                "What happens when AI moves into real code: debt that builds up unseen, the governance that keeps it in check, and the postmortem of an agent that broke everything.",
        },
    },
};

const LATEST_BLOCK: Record<Locale, string> = {
    es: "Nuevas entregas",
    en: "Latest installments",
};

function toLocale(lang: string): Locale {
    return lang === "en" ? "en" : "es";
}

export function getSeriesSummary(name: string, lang: string): string | undefined {
    return SERIES[toLocale(lang)][name]?.summary;
}

/**
 * Group the published parts of a series into thematic blocks, each block in
 * part order. Series without blocks return a single untitled block.
 */
export function getSeriesBlocks(name: string, lang: string, posts?: Post[]): SeriesBlock[] {
    const locale = toLocale(lang);
    const parts = posts ?? getPostsBySeries(name, locale);
    const defs = SERIES[locale][name]?.blocks;

    if (!defs || defs.length === 0) {
        return parts.length > 0 ? [{ title: "", posts: parts }] : [];
    }

    const assigned = new Set<string>();
    const blocks: SeriesBlock[] = defs.map((def) => {
        const members = new Set(def.slugs);
        const blockPosts = parts.filter((post) => members.has(post.slug));
        blockPosts.forEach((post) => assigned.add(post.slug));
        return { title: def.title, description: def.description, posts: blockPosts };
    });

    const rest = parts.filter((post) => !assigned.has(post.slug));
    if (rest.length > 0) blocks.push({ title: LATEST_BLOCK[locale], posts: rest });

    return blocks.filter((block) => block.posts.length > 0);
}

/** Position of a post inside its series plus its neighbours, by part order. */
export function getSeriesNavigation(name: string, slug: string, lang: string): SeriesNavigation | null {
    const parts = getPostsBySeries(name, toLocale(lang));
    const index = parts.findIndex((post) => post.slug === slug);
    if (index === -1) return null;

    return {
        name,
        total: parts.length,
        position: index + 1,
        previous: parts[index - 1],
        next: parts[index + 1],
    };
}
