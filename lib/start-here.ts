import type { PillarId } from "./pillars";

/**
 * "Si vienes de cero, empieza aquí": a curated reading path per pillar, in the
 * order a newcomer should read it. Each step says what the reader gets from it.
 * Shown at the top of each pillar landing and on /{lang}/empieza-aqui.
 *
 * Slugs that are missing or unpublished are skipped at render time, so a path
 * can reference a post before it ships. Keep 3-5 steps per path.
 */

export interface StartHereStep {
    slug: string;
    why: string;
}

type Paths = Partial<Record<PillarId, StartHereStep[]>>;

export const START_HERE: Record<"es" | "en", Paths> = {
    es: {
        "construir-con-ia": [
            { slug: "ingenieria-software-era-ia-mas-alla-vibe-coding", why: "El mapa: dónde se rompe el código generado y qué prácticas lo sostienen." },
            { slug: "construyendo-con-ia-parte-1-caja-negra-black-box-problem", why: "Por qué la IA acelera la deuda estructural aunque el código funcione." },
            { slug: "construyendo-con-ia-parte-2-el-orden-que-me-salvo", why: "Cómo darle reglas al agente con un archivo de gobernanza versionado." },
            { slug: "construyendo-con-ia-parte-3-cuando-el-agente-rompe-todo", why: "Un postmortem real y el checklist que salió de él." },
            { slug: "cursor-copilot-claude-code-evaluacion-2026", why: "Con qué criterios elegir herramienta para tu equipo." },
        ],
        "agentes-en-produccion": [
            { slug: "orchestrator-worker-multi-agente-produccion", why: "El patrón multi-agente base, antes de cualquier caso de empresa." },
            { slug: "mcp-en-produccion-patrones-de-integracion-real", why: "Cómo conectar herramientas con MCP sin que un timeout tumbe todo." },
            { slug: "agentes-tolerantes-a-fallas-7-patrones-de-sistemas-distribuidos-que-ningun-prompt-reemplaza", why: "Retries, idempotencia y sagas aplicados al loop del agente." },
            { slug: "observabilidad-sistemas-ia-trazas-opentelemetry", why: "Qué instrumentar para ver las decisiones del agente." },
            { slug: "evals-de-agentes-en-9-etapas-como-aws-atrapa-respuestas-fluidas-pero-incorrectas", why: "Cómo medir si las respuestas son correctas, de CI a producción." },
        ],
        arquitectura: [
            { slug: "hexagonal-architecture-python-fastapi", why: "Cuándo la arquitectura hexagonal se paga sola y cuándo sobra." },
            { slug: "patron-repository-en-python-con-fastapi-guia-completa", why: "El patrón repository con código completo y sus antipatrones." },
            { slug: "solid-en-microservicios-cuando-aplicar-y-cuando-es-excesivo", why: "SOLID con criterio: en qué contextos ahorra meses." },
            { slug: "arquitectura-hexagonal-agentes-ia-patrones-mcp", why: "Los mismos límites aplicados a agentes y MCP." },
            { slug: "innova-ia-integrar-agentes-arquitecturas-enterprise-sin-romper-stack", why: "Integrar agentes en un stack enterprise sin tocar el dominio." },
        ],
        seguridad: [
            { slug: "guia-openclaw-2026-controles-seguridad", why: "Los controles básicos de un agente personal, explicados sin jerga." },
            { slug: "el-agente-que-escapo-lecciones-del-breach-de-openai-contra-medicare", why: "Un incidente real y los cuatro controles que lo habrían frenado." },
            { slug: "agentes-multi-tenant-silo-pool-o-bridge-y-por-que-axonius-eligio-silo", why: "Cómo aislar datos entre clientes cuando hay un agente en medio." },
            { slug: "governance-a-escala-kpmg-despliega-276000-agentes-ia-con-microsoft-agent-365", why: "Gobernanza cuando los agentes se cuentan por miles." },
            { slug: "hacking-blanco-arquitectura-software-defensas-capas-cloud-first", why: "Defensa en capas para sistemas cloud-first." },
        ],
    },
    en: {
        "construir-con-ia": [
            { slug: "vibe-coding-production-reality", why: "Where AI-assisted code breaks once it reaches production." },
            { slug: "building-with-ai-lo-que-nadie-te-dice-part-1-black-box-problem", why: "Why AI speeds up structural debt even when the code works." },
            { slug: "building-with-ai-lo-que-nadie-te-dice-part-2-governance-order", why: "How to give the agent rules with a versioned governance file." },
            { slug: "building-with-ai-lo-que-nadie-te-dice-part-3-incident", why: "A real postmortem and the checklist that came out of it." },
            { slug: "cursor-copilot-claude-code-evaluation-2026", why: "How to pick a tool for your team." },
        ],
        seguridad: [
            { slug: "openclaw-2026-security-controls-guide", why: "The basic controls for a personal agent, without jargon." },
            { slug: "building-secure-software-with-llms-august-2026-frontier", why: "Where model progress and security meet in 2026." },
        ],
    },
};
