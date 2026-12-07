/**
 * Metadata for the hand-drawn diagrams used in posts as <Diagram id="..." />.
 * The drawing lives in components/diagrams/; this file holds the text a
 * screen reader, the .md view and llms-full.txt use in place of the image.
 * Keep `description` a full sentence that says what the diagram shows.
 */

export interface DiagramMeta {
    title: string;
    description: string;
}

export const DIAGRAMS = {
    "orchestrator-worker": {
        title: "Patrón orchestrator-worker",
        description:
            "Un objetivo entra al orchestrator, que razona y planea; reparte subtareas a dos workers en paralelo (búsqueda y redacción); sus resultados vuelven al orchestrator, que los sintetiza en el resultado final.",
    },
    "otel-trace-waterfall": {
        title: "Traza de un agente en OpenTelemetry",
        description:
            "Cascada de spans de la traza generar_post: orchestrator.plan 200 ms, worker.research 3200 ms con la tool search_web de 800 ms dentro, worker.draft 4100 ms y worker.seo_review 900 ms, en secuencia, 8.4 s en total.",
    },
    "hexagonal-ports": {
        title: "Arquitectura hexagonal: puertos y adaptadores",
        description:
            "El núcleo de aplicación en Python puro vive dentro del hexágono con un puerto de entrada y uno de salida. El adaptador HTTP de FastAPI y el adaptador de PostgreSQL quedan afuera y dependen de los puertos; ninguna dependencia apunta del núcleo hacia afuera.",
    },
    "repository-layers": {
        title: "Patrón repository",
        description:
            "La capa de servicio depende de la interfaz UserRepository del dominio (get_by_id, create, update). SQLRepository sobre PostgreSQL y MongoRepository sobre MongoDB implementan esa interfaz; el servicio no conoce a ninguna de las dos.",
    },
    "hexagonal-agents-mcp": {
        title: "Agentes dentro de una arquitectura hexagonal",
        description:
            "FastAPI entra por el puerto AgentOrchestratorPort al núcleo (casos de uso, entidades y eventos de dominio). El núcleo sale por VectorStorePort, implementado con pgvector, y por MCPServerPort, implementado con un servidor MCP. Los adaptadores dependen de los puertos.",
    },
    "enterprise-layers-agents": {
        title: "Capas antes y después de integrar agentes",
        description:
            "Dos pilas de cuatro capas: adaptadores de entrada, aplicación, dominio y adaptadores de salida. Con agentes, solo cambian dos: la capa de aplicación suma una capa de orquestación de agentes y los adaptadores de salida suman servidores MCP como contratos de tools. El dominio queda igual.",
    },
    "tenancy-pool-bridge-silo": {
        title: "Pool, bridge y silo para agentes multi-tenant",
        description:
            "Pool: dos tenants comparten un runtime y el aislamiento depende del ruteo por tenant_id en el código del agente. Bridge: el runtime es compartido pero cada llamada a tools pasa por un gateway con políticas Cedar y credenciales STS por tenant. Silo: cada tenant tiene su propio runtime y sus propios datos, aislados por IAM.",
    },
    "evals-9-stages": {
        title: "Las nueve etapas de evaluación de agentes",
        description:
            "Antes de producción: 1 Foundation, 2 Experiment, 3 Merge en CI y 4 Gate en CD. En producción: 5 Canary, 6 Adversary, 7 Drift, 8 Pulse y 9 Feedback loop, que devuelve lo aprendido en producción a la etapa 1.",
    },
    "agent-loop-harness": {
        title: "El loop del agente como sistema distribuido",
        description:
            "El modelo propone una acción, el harness la ejecuta contra tools y APIs externas y devuelve el resultado al modelo. Los siete patrones de tolerancia a fallas viven en el harness: retries con backoff, timeouts y deadlines, idempotencia, circuit breakers, bulkheads, degradación elegante y compensación tipo saga.",
    },
    "defense-in-depth-k8s": {
        title: "Defensa en capas en Kubernetes",
        description:
            "Cuatro capas concéntricas alrededor del servicio: NetworkPolicies (qué habla con qué), admission controllers (qué se despliega), secrets con rotación (credenciales de vida corta) y service mesh con mTLS (identidad entre servicios). Un atacante tiene que atravesar las cuatro.",
    },
} satisfies Record<string, DiagramMeta>;

export type DiagramId = keyof typeof DIAGRAMS;

export function isDiagramId(id: string): id is DiagramId {
    return Object.prototype.hasOwnProperty.call(DIAGRAMS, id);
}
