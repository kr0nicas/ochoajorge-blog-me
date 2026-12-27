/**
 * Content for the "What I build" page (/[lang]/projects).
 *
 * Every product here is private: describe each one by the problem it solves,
 * the approach and the result. Never add product names, domains, client names
 * or links to private repositories (see AGENTS.md and the NDA rules).
 */

type Locale = "es" | "en";

export interface BuildCase {
    title: string;
    problem: string;
    approach: string;
    result: string;
    decision?: string;
    stack: string[];
}

interface BuildsContent {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    headline: string;
    headlineAccent: string;
    lede: string;
    stats: { value: string; label: string }[];
    casesTitle: string;
    labels: { problem: string; approach: string; result: string; decision: string };
    cases: BuildCase[];
    /** Home page card for the first case. */
    homeFeature: { summary: string; stats: { value: string; label: string }[]; cta: string };
    moreTitle: string;
    more: string[];
    aiTitle: string;
    aiIntro: string;
    aiSteps: { title: string; body: string }[];
    aiOutcome: string;
    whyTitle: string;
    why: { title: string; body: string }[];
    ctaTitle: string;
    ctaBody: string;
    ctaButton: string;
}

export const BUILDS: Record<Locale, BuildsContent> = {
    es: {
        metaTitle: "Qué construyo | Jorge Ochoa",
        metaDescription:
            "Casos reales: una fábrica de software operada por agentes de IA, firma electrónica para entidades reguladas y conocimiento empresarial vía MCP.",
        eyebrow: "Qué construyo",
        headline: "Diseño sistemas que llegan a producción,",
        headlineAccent: "y los equipos de agentes de IA que los construyen.",
        lede: "Arquitecto de software con 14 años en sistemas corporativos. En mi tiempo propio llevo productos completos de la idea a producción con un equipo de agentes de IA que diseñé y gobierno. En 2026 sostuve más de diez proyectos activos en paralelo: una persona con la cadencia de un equipo. Los productos son privados; aquí cuento qué resuelven y cómo están hechos.",
        stats: [
            { value: "9", label: "agentes con los roles de un equipo de software" },
            { value: "200+", label: "historias implementadas por agentes en un solo producto" },
            { value: "0,5–1,5 USD", label: "por historia, en 12 a 18 minutos al primer intento" },
            { value: "40+", label: "decisiones de arquitectura documentadas en un proyecto" },
            { value: "4", label: "clientes usando una de mis plataformas" },
        ],
        casesTitle: "Tres casos",
        labels: { problem: "Problema", approach: "Enfoque", result: "Resultado", decision: "Decisión clave" },
        cases: [
            {
                title: "Una fábrica de software operada por agentes",
                problem:
                    "Los agentes de código escriben rápido, pero sin gobierno tocan las pruebas, se saltan la CI, gastan sin control y nadie responde por el release.",
                approach:
                    "Diseñé una capa de orquestación y gobierno con nueve roles (analista, arquitecto, scrum master, test engineer, desarrollador, revisor, verificador, release manager y despachador), cada uno con un contrato de salida validado. Orquestación durable y guardrails deterministas: quien programa no puede tocar pruebas ni CI, quien escribe las pruebas no ve el código, cada agente corre en un contenedor efímero sin credenciales y hay tope en USD por historia, sprint y proyecto. Un router elige el modelo más económico capaz y escala solo tras fallos atribuibles al rol. Yo apruebo el backlog y cada release.",
                result:
                    "Un piloto completó 9 historias en dos sprints, con dos releases aprobadas, por 1,70 USD en total. En un producto Go + Next.js, cada historia cuesta entre 0,5 y 1,5 USD y tarda de 12 a 18 minutos al primer intento. 96% de cobertura de pruebas y más de 40 ADR.",
                decision:
                    "Construí sobre un SDK de agentes existente en lugar de un framework propio, y concentré el esfuerzo en lo que nadie trae listo: gobierno, costo y trazabilidad.",
                stack: ["Python", "Temporal", "Claude Agent SDK", "Docker"],
            },
            {
                title: "Firma electrónica para entidades reguladas, construida por agentes",
                problem:
                    "Las entidades financieras supervisadas necesitan onboarding documental y firma con validez legal, aislamiento total entre clientes y una auditoría que se pueda verificar.",
                approach:
                    "SaaS white-label y multi-tenant. Aislamiento por cliente con Row-Level Security desde la primera migración, cifrado por sobre (AES-256-GCM) con borrado criptográfico, auditoría con hash encadenado que delata cualquier alteración, segundo factor y aprobación de dos personas para las acciones sensibles.",
                result:
                    "Más de 200 historias Gherkin implementadas por la fábrica del caso anterior, con pruebas y CI en cada pull request. Entorno en Google Cloud desde diciembre de 2026, en validación de su primera fase. Las correcciones de seguridad de la consola las hice a mano: hay partes que no delego.",
                stack: ["Go", "Next.js", "PostgreSQL", "Cloud Run", "Terraform"],
            },
            {
                title: "El conocimiento de una empresa, listo para cualquier agente",
                problem:
                    "Cada empresa que conecta un agente a sus documentos reimplementa ingesta, chunking, RAG y control de acceso.",
                approach:
                    "Indexar una sola vez y exponer el conocimiento como servidor MCP multi-tenant, para que cada cliente conecte los agentes que quiera. Reglas que el código nunca rompe: aislamiento por cliente, el agente responde \"no lo encuentro\" antes que inventar, cada fragmento muestra cuándo se sincronizó, y 23 reglas de negocio vigiladas por hooks y pruebas de aislamiento obligatorias.",
                result:
                    "4 clientes usan el sistema hoy. Nació de un pivote: un agente público que lancé en marzo de 2026 y discontinué me enseñó que el valor estaba en el conocimiento privado de cada empresa.",
                stack: ["Go", "Python", "TypeScript", "PostgreSQL", "MCP"],
            },
        ],
        homeFeature: {
            summary:
                "Diseñé nueve agentes con roles separados: quien programa no puede tocar las pruebas, cada historia tiene un tope en USD y yo apruebo cada release.",
            stats: [
                { value: "9", label: "historias completadas en un piloto de dos sprints" },
                { value: "0,5–1,5 USD", label: "por historia en un producto Go + Next.js" },
                { value: "96%", label: "de cobertura de pruebas" },
            ],
            cta: "Ver el caso completo",
        },
        moreTitle: "Más de lo que construyo",
        more: [
            "Centro de mando para agentes de código: lanza y monitorea sesiones con costo y estado en vivo.",
            "Fábrica de apps internas a pedido desde un chat, con sandbox, autenticación fuerte y aprobación humana antes de publicar.",
            "SaaS multi-tenant en GKE Autopilot y gobierno de una organización de Google Cloud con IaC, IAM, auditoría y FinOps.",
            "App de escritorio con actualizaciones firmadas (Ed25519), 14 sprints y 6 ADR.",
            "Curso de IA generativa de 16 horas para no técnicos, con ediciones para empresas.",
        ],
        aiTitle: "Cómo multiplico mi rendimiento con IA",
        aiIntro: "Trato a los agentes como un equipo: necesitan especificación, límites y métricas.",
        aiSteps: [
            {
                title: "Especificación como contrato",
                body: "Historias en Gherkin, ADR y un documento de arquitectura antes de la primera línea de código.",
            },
            {
                title: "Roles que se vigilan entre sí",
                body: "Quien escribe las pruebas no ve el código; quien programa no puede tocar las pruebas.",
            },
            { title: "Costo por tarea", body: "El modelo más barato capaz, y un tope en USD por historia." },
            { title: "El humano en lo que importa", body: "Backlog, releases y seguridad pasan por mí." },
        ],
        aiOutcome:
            "Así una sola persona sostiene varios productos con pruebas, CI, infraestructura como código y decisiones documentadas.",
        whyTitle: "Por qué tu organización me querría",
        why: [
            {
                title: "Llevo IA a producción con gobierno",
                body: "Sé dónde van las puertas humanas, los límites de costo y la auditoría.",
            },
            {
                title: "Criterio corporativo, velocidad de fundador",
                body: "14 años en sistemas a escala y certificación Google Cloud Professional Cloud Architect.",
            },
            { title: "Decido con trade-offs explícitos", body: "Y los dejo por escrito en ADR que el equipo puede revisar." },
            {
                title: "Multiplico al equipo",
                body: "Enseño con cursos, este blog y una guía abierta para operar agentes en producción.",
            },
            {
                title: "Idiomas",
                body: "Español nativo; inglés profesional para el trabajo técnico, apoyado en herramientas de IA.",
            },
        ],
        ctaTitle: "¿Tu equipo está llevando IA a producción?",
        ctaBody: "Escucho propuestas de roles de arquitectura, plataforma e IA aplicada, remotos o híbridos.",
        ctaButton: "Hablemos",
    },
    en: {
        metaTitle: "What I build | Jorge Ochoa",
        metaDescription:
            "Real cases: a software factory run by AI agents, e-signature for regulated institutions, and enterprise knowledge served over MCP.",
        eyebrow: "What I build",
        headline: "I design systems that reach production,",
        headlineAccent: "and the AI agent teams that build them.",
        lede: "Software architect with 14 years in enterprise systems. On my own time I take complete products from idea to production with a team of AI agents I designed and govern. In 2026 I ran more than ten active projects in parallel: one person with the cadence of a team. The products are private, so here I describe what they solve and how they are built.",
        stats: [
            { value: "9", label: "agents playing the roles of a software team" },
            { value: "200+", label: "stories implemented by agents in a single product" },
            { value: "$0.5–1.5", label: "per story, in 12 to 18 minutes on the first attempt" },
            { value: "40+", label: "architecture decisions documented in one project" },
            { value: "4", label: "clients using one of my platforms" },
        ],
        casesTitle: "Three cases",
        labels: { problem: "Problem", approach: "Approach", result: "Result", decision: "Key decision" },
        cases: [
            {
                title: "A software factory run by agents",
                problem:
                    "Coding agents write fast, but without governance they touch the tests, skip CI, spend without limits, and nobody owns the release.",
                approach:
                    "I designed an orchestration and governance layer with nine roles (analyst, architect, scrum master, test engineer, developer, reviewer, verifier, release manager, and dispatcher), each with a validated output contract. Durable orchestration and deterministic guardrails: the developer cannot touch tests or CI, the test engineer never sees the code, every agent runs in an ephemeral container with no credentials, and there is a USD cap per story, sprint, and project. A router picks the cheapest capable model and escalates only after failures attributable to the role. I approve the backlog and every release.",
                result:
                    "A pilot completed 9 stories in two sprints, with two approved releases, for $1.70 in total. On a Go + Next.js product, each story costs $0.5 to $1.5 and takes 12 to 18 minutes on the first attempt. 96% test coverage and more than 40 ADRs.",
                decision:
                    "I built on an existing agent SDK instead of a custom framework, and focused on what nobody ships ready-made: governance, cost, and traceability.",
                stack: ["Python", "Temporal", "Claude Agent SDK", "Docker"],
            },
            {
                title: "E-signature for regulated institutions, built by agents",
                problem:
                    "Supervised financial institutions need document onboarding and legally valid signatures, full isolation between clients, and an audit trail anyone can verify.",
                approach:
                    "White-label, multi-tenant SaaS. Per-client isolation with Row-Level Security from the first migration, envelope encryption (AES-256-GCM) with crypto-shredding, a hash-chained audit log that exposes any tampering, second factor, and two-person approval for sensitive actions.",
                result:
                    "More than 200 Gherkin stories implemented by the factory above, with tests and CI on every pull request. Running on Google Cloud since December 2026, validating its first phase. I fixed the console's security issues by hand: some parts I do not delegate.",
                stack: ["Go", "Next.js", "PostgreSQL", "Cloud Run", "Terraform"],
            },
            {
                title: "A company's knowledge, ready for any agent",
                problem:
                    "Every company that connects an agent to its documents rebuilds ingestion, chunking, RAG, and access control.",
                approach:
                    "Index once and expose the knowledge as a multi-tenant MCP server, so each client connects whatever agents it wants. Rules the code never breaks: per-client isolation, the agent says \"I can't find it\" rather than invent, every chunk shows when it was synced, and 23 business rules enforced by hooks plus mandatory isolation tests.",
                result:
                    "4 clients use the system today. It came from a pivot: a public agent I launched in March 2026 and later shut down taught me the value was in each company's private knowledge.",
                stack: ["Go", "Python", "TypeScript", "PostgreSQL", "MCP"],
            },
        ],
        homeFeature: {
            summary:
                "I designed nine agents with separate roles: the developer cannot touch the tests, every story has a USD cap, and I approve every release.",
            stats: [
                { value: "9", label: "stories completed in a two-sprint pilot" },
                { value: "$0.5–1.5", label: "per story on a Go + Next.js product" },
                { value: "96%", label: "test coverage" },
            ],
            cta: "Read the full case",
        },
        moreTitle: "More of what I build",
        more: [
            "A command center for coding agents: launch and monitor sessions with live cost and status.",
            "An on-demand internal app factory driven from chat, with sandboxing, strong authentication, and human approval before publishing.",
            "Multi-tenant SaaS on GKE Autopilot and governance of a Google Cloud organization with IaC, IAM, auditing, and FinOps.",
            "A desktop app with signed updates (Ed25519), 14 sprints, and 6 ADRs.",
            "A 16-hour generative AI course for non-technical people, with editions for companies.",
        ],
        aiTitle: "How I multiply my output with AI",
        aiIntro: "I treat agents as a team: they need specifications, limits, and metrics.",
        aiSteps: [
            {
                title: "Specification as a contract",
                body: "Gherkin stories, ADRs, and an architecture document before the first line of code.",
            },
            {
                title: "Roles that check each other",
                body: "Whoever writes the tests never sees the code; whoever codes cannot touch the tests.",
            },
            { title: "Cost per task", body: "The cheapest capable model, and a USD cap per story." },
            { title: "A human where it matters", body: "Backlog, releases, and security go through me." },
        ],
        aiOutcome:
            "That is how one person sustains several products with tests, CI, infrastructure as code, and documented decisions.",
        whyTitle: "Why your organization would want me",
        why: [
            {
                title: "I take AI to production with governance",
                body: "I know where the human gates, cost limits, and audit trails belong.",
            },
            {
                title: "Enterprise judgment, founder speed",
                body: "14 years in systems at scale and Google Cloud Professional Cloud Architect certification.",
            },
            { title: "I decide with explicit trade-offs", body: "And I write them down in ADRs the team can review." },
            {
                title: "I multiply the team",
                body: "I teach through courses, this blog, and an open guide to running agents in production.",
            },
            {
                title: "Languages",
                body: "Native Spanish; professional English for technical work, supported by AI tools.",
            },
        ],
        ctaTitle: "Is your team taking AI to production?",
        ctaBody: "I'm open to software architecture, platform, and applied AI roles, remote or hybrid.",
        ctaButton: "Let's talk",
    },
};
