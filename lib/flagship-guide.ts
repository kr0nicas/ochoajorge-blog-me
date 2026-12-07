/**
 * Flagship guide: "Operar agentes de IA en producción".
 * A checklist distilled from the "Construyendo con IA" and "Arquitectura de
 * Software Avanzada" series. Single source for the HTML page and the
 * downloadable Markdown version. Spanish only for now.
 *
 * `reads` lists post slugs from content/posts/es; missing or draft posts are
 * skipped at render time, so a renamed post never breaks the guide.
 */

export interface GuideSection {
    id: string;
    title: string;
    why: string;
    checks: string[];
    reads: string[];
}

export const GUIDE = {
    slug: "guia-agentes-produccion",
    title: "Operar agentes de IA en producción: la guía",
    description:
        "Checklist de 10 áreas para llevar agentes de IA a producción y mantenerlos confiables: contratos MCP, fallas, evals, observabilidad, costo y gobernanza.",
    updated: "2026-12-04",
    intro: [
        "Un agente que funciona en el demo todavía tiene que sobrevivir a usuarios reales, servicios que fallan, costos que crecen y auditorías. Esta guía junta en un solo lugar lo que aprendí escribiendo más de 28 entregas sobre agentes en producción y estudiando cómo lo resuelven equipos que ya los operan a escala.",
        "Úsala como checklist antes de un lanzamiento o como agenda para una revisión de arquitectura. Cada área trae el porqué, los puntos a verificar y las lecturas que lo desarrollan a fondo.",
    ],
    sections: [
        {
            id: "alcance",
            title: "1. Define el trabajo antes del prompt",
            why: "La mayoría de los agentes que fallan en producción fallan por alcance difuso. Un agente con un trabajo acotado se puede evaluar, monitorear y explicar.",
            checks: [
                "El agente tiene una tarea escrita en una frase, con entradas y salidas definidas.",
                "Existe una métrica de éxito medible fuera del modelo (tickets resueltos, tiempo ahorrado, tasa de error).",
                "Está escrito qué queda fuera del alcance y a quién se escala.",
                "Hay una línea base sin agente para comparar.",
            ],
            reads: [
                "construyendo-con-ia-parte-1-caja-negra-black-box-problem",
                "google-ai-agent-clinic-5-lecciones-al-refactorizar-un-monolito-a-un-agente-de-produccion",
            ],
        },
        {
            id: "arquitectura",
            title: "2. Trata al agente como un adaptador",
            why: "El dominio de tu negocio debe sobrevivir a un cambio de modelo o de framework. Ubicar al agente en el borde de la arquitectura protege años de disciplina.",
            checks: [
                "El agente accede al dominio por puertos explícitos, sin tocar la base de datos directo.",
                "Cambiar de proveedor de modelo toca un solo adaptador.",
                "La orquestación (quién llama a quién) vive en código versionado y probado.",
                "Los patrones multi-agente se eligen por necesidad: un agente simple primero.",
            ],
            reads: [
                "arquitectura-hexagonal-agentes-ia-patrones-mcp",
                "innova-ia-integrar-agentes-arquitecturas-enterprise-sin-romper-stack",
                "orchestrator-worker-multi-agente-produccion",
            ],
        },
        {
            id: "herramientas",
            title: "3. Herramientas con contrato",
            why: "Cada herramienta es una API que un modelo va a llamar de formas que no imaginaste. MCP da el contrato; tú pones la infraestructura alrededor.",
            checks: [
                "Cada tool tiene esquema de entrada estricto, descripción precisa y errores tipados.",
                "Las tools de escritura son idempotentes o piden confirmación.",
                "Hay un gateway o registro central de tools con autenticación y rate limiting.",
                "Los cambios de una tool se versionan para no romper agentes dependientes.",
            ],
            reads: [
                "mcp-como-contrato-entre-agentes",
                "mcp-en-produccion-patrones-de-integracion-real",
                "eon-y-el-mcp-gateway-de-2-dias-a-2-minutos-para-humanos-y-agentes",
            ],
        },
        {
            id: "fallas",
            title: "4. Asume que todo falla",
            why: "Un agente encadena llamadas a modelos y servicios; la probabilidad de que algo falle en una tarea larga es alta. Los patrones de sistemas distribuidos siguen aplicando.",
            checks: [
                "Toda llamada externa tiene timeout, retry con backoff y circuit breaker.",
                "Las tareas largas guardan estado y se pueden reanudar.",
                "Existe un modo degradado cuando el modelo o una tool no responde.",
                "Hay un runbook para el día en que el agente rompe algo.",
            ],
            reads: [
                "agentes-tolerantes-a-fallas-7-patrones-de-sistemas-distribuidos-que-ningun-prompt-reemplaza",
                "construyendo-con-ia-parte-3-cuando-el-agente-rompe-todo",
            ],
        },
        {
            id: "evals",
            title: "5. Evals antes de cada cambio",
            why: "Las respuestas de un modelo suenan bien aunque estén mal. Sin evals, cada cambio de prompt o de modelo es una apuesta.",
            checks: [
                "Hay un set de casos reales con respuesta esperada, versionado junto al código.",
                "Las evals corren en CI ante cambios de prompt, modelo o tools.",
                "Un juez (LLM o humano) revisa una muestra del tráfico de producción.",
                "Se mide la tasa de respuestas fluidas pero incorrectas, además de la exactitud.",
            ],
            reads: [
                "evals-de-agentes-en-9-etapas-como-aws-atrapa-respuestas-fluidas-pero-incorrectas",
                "state-farm-llm-como-juez-para-monitorear-agentes-ia-en-produccion",
                "mondaycom-el-harness-que-hace-confiable-a-un-agente-en-produccion",
            ],
        },
        {
            id: "observabilidad",
            title: "6. Observabilidad de punta a punta",
            why: "Depurar un agente sin trazas es adivinar. Necesitas ver cada paso: prompt, llamada a tool, latencia y decisión.",
            checks: [
                "Cada ejecución tiene una traza (OpenTelemetry) que cruza agente, tools y servicios.",
                "Se registran tokens, costo y latencia por paso y por tarea.",
                "Hay alertas sobre tasa de error, timeouts y desvíos de costo.",
                "Las trazas permiten reproducir una conversación problemática.",
            ],
            reads: [
                "observabilidad-sistemas-ia-trazas-opentelemetry",
                "innova-ia-produccion-monitorabilidad-observabilidad-sistemas-multi-agente",
            ],
        },
        {
            id: "costo",
            title: "7. Costo por tarea bajo control",
            why: "El costo de un agente crece con el uso y con cada paso extra. Los equipos que lo controlan rutean, cachean y miden por tarea.",
            checks: [
                "Conoces el costo promedio y el p95 por tarea completada.",
                "Las consultas simples se resuelven con reglas o modelos pequeños antes de llegar al modelo grande.",
                "Hay caché para respuestas y contexto repetidos.",
                "Existe un presupuesto con corte automático por usuario o por tarea.",
            ],
            reads: [
                "ruteo-en-cascada-para-agentes-el-70-por-ciento-de-u-mobile-que-nunca-toca-un-llm",
                "10000-agentes-en-produccion-como-una-fortune-500-bajo-el-costo-por-hora-de-180-a-034",
                "shopify-sidekick-el-bucle-de-aprendizaje-continuo-que-reduce-costos-96",
            ],
        },
        {
            id: "seguridad",
            title: "8. Seguridad y aislamiento",
            why: "Un agente con herramientas es un actor con permisos. Hay que limitarlo como a cualquier cuenta de servicio, y un poco más.",
            checks: [
                "Cada agente tiene permisos mínimos y credenciales propias, nunca las del usuario sin acotar.",
                "Los datos de un tenant no pueden llegar al contexto de otro.",
                "Las entradas externas se tratan como no confiables (prompt injection).",
                "Las acciones irreversibles requieren aprobación explícita.",
            ],
            reads: [
                "el-agente-que-escapo-lecciones-del-breach-de-openai-contra-medicare",
                "agentes-multi-tenant-silo-pool-o-bridge-y-por-que-axonius-eligio-silo",
                "construir-software-seguro-con-llms-el-frontier-de-agosto-2026",
            ],
        },
        {
            id: "gobernanza",
            title: "9. Humano en el bucle y gobernanza",
            why: "Escalar agentes en una organización exige saber quién responde por cada decisión. El juicio humano se diseña, no se agrega al final.",
            checks: [
                "Está definido en qué decisiones interviene un humano y con qué umbral.",
                "Cada acción del agente queda auditada con quién, qué y por qué.",
                "Hay un inventario de agentes con dueño, alcance y nivel de riesgo.",
                "Existe un proceso para retirar o pausar un agente.",
            ],
            reads: [
                "agentes-ia-en-klarna-3-capas-de-juicio-y-el-humano-bajo-demanda",
                "governance-a-escala-kpmg-despliega-276000-agentes-ia-con-microsoft-agent-365",
                "ai-sdlc-en-verisk-5-agentes-sin-orquestador-y-un-humano-en-cada-frontera",
            ],
        },
        {
            id: "plataforma",
            title: "10. Una plataforma, no un agente a la vez",
            why: "Cuando el segundo y el tercer agente llegan, repetir gateway, evals y despliegue por cada uno sale caro. Una plataforma compartida saca a los agentes del purgatorio del piloto.",
            checks: [
                "Gateway de modelos, registro de tools, evals y observabilidad son servicios compartidos.",
                "Un agente nuevo llega a producción con una plantilla, en días.",
                "El despliegue usa la misma infraestructura que el resto del software (Kubernetes, CI/CD).",
                "Se mide el valor entregado por agente para decidir dónde invertir.",
            ],
            reads: [
                "wood-mackenzie-apex-la-plataforma-compartida-que-saca-a-los-agentes-del-purgatorio-poc",
                "plataforma-de-agentes-en-doordash-llm-gateway-mcp-y-evals-a-2000-diarios",
                "agentes-ia-en-kubernetes-deploy-y-escalado",
                "gitlab-duo-y-el-roi-de-la-ia-como-medir-lo-que-los-agentes-aportan-al-sdlc",
            ],
        },
    ] satisfies GuideSection[],
};
