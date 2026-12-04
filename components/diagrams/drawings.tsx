import type { DiagramId } from "@/lib/diagrams";
import { Arrow, Box, Label, type Point } from "./primitives";

/**
 * One hand-drawn SVG per diagram id. Coordinates are in viewBox units; the
 * figure scales to the column width and scrolls sideways under its min width.
 */

interface Drawing {
    width: number;
    height: number;
    render: (m: string) => React.ReactNode;
}

/** Pointy-left/right hexagon. */
function hexagon(cx: number, cy: number, r: number): string {
    return [0, 60, 120, 180, 240, 300]
        .map((deg) => {
            const a = (deg * Math.PI) / 180;
            return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
        })
        .join(" ");
}

export const DRAWINGS: Record<DiagramId, Drawing> = {
    "orchestrator-worker": {
        width: 640,
        height: 452,
        render: (m) => (
            <>
                <Box x={260} y={8} w={120} h={34} title="Objetivo" pill />
                <Arrow markerId={m} points={[[320, 42], [320, 72]]} />
                <Box x={200} y={72} w={240} h={60} title="Orchestrator" sub="razona y planea" tone="brand" />
                <Arrow markerId={m} points={[[280, 132], [280, 156], [180, 156], [180, 184]]} label="subtarea" labelAt={[230, 150]} />
                <Arrow markerId={m} points={[[360, 132], [360, 156], [460, 156], [460, 184]]} label="subtarea" labelAt={[410, 150]} />
                <Box x={80} y={184} w={200} h={60} title="Worker A" sub="búsqueda · contexto propio" />
                <Box x={360} y={184} w={200} h={60} title="Worker B" sub="redacción · contexto propio" />
                <Label x={320} y={219} anchor="middle" kind="label">en paralelo</Label>
                <Arrow markerId={m} points={[[180, 244], [180, 270], [280, 270], [280, 296]]} label="resultado" labelAt={[230, 264]} />
                <Arrow markerId={m} points={[[460, 244], [460, 270], [360, 270], [360, 296]]} label="resultado" labelAt={[410, 264]} />
                <Box x={200} y={296} w={240} h={60} title="Orchestrator" sub="sintetiza" tone="brand" />
                <Arrow markerId={m} points={[[320, 356], [320, 408]]} />
                <Box x={250} y={408} w={140} h={34} title="Resultado" pill tone="accent" />
            </>
        ),
    },

    "otel-trace-waterfall": {
        width: 680,
        height: 300,
        render: () => {
            const x0 = 250;
            const scale = 400 / 8400; // px per ms
            const rows: Array<{ name: string; start: number; ms: number; depth: number; tone: string; attr?: string }> = [
                { name: "generar_post", start: 0, ms: 8400, depth: 0, tone: "brand", attr: 'topic="MCP"' },
                { name: "orchestrator.plan", start: 0, ms: 200, depth: 1, tone: "neutral", attr: "plan=[research, draft, seo]" },
                { name: "worker.research", start: 200, ms: 3200, depth: 1, tone: "neutral", attr: "sources=3 · tokens=1240" },
                { name: "tool.search_web", start: 200, ms: 800, depth: 2, tone: "accent" },
                { name: "worker.draft", start: 3400, ms: 4100, depth: 1, tone: "neutral", attr: "tokens=2800" },
                { name: "worker.seo_review", start: 7500, ms: 900, depth: 1, tone: "neutral", attr: "issues=2 · score=87" },
            ];
            const top = 46;
            const rowH = 40;
            return (
                <>
                    <Label x={16} y={22}>span</Label>
                    {[0, 2000, 4000, 6000, 8000].map((t) => (
                        <g key={t}>
                            <line x1={x0 + t * scale} x2={x0 + t * scale} y1={30} y2={top + rows.length * rowH} className="dg-grid" />
                            <text x={x0 + t * scale} y={22} textAnchor="middle" className="dg-label">
                                {t === 0 ? "0" : `${t / 1000} s`}
                            </text>
                        </g>
                    ))}
                    {rows.map((r, i) => {
                        const y = top + i * rowH;
                        const bx = x0 + r.start * scale;
                        const bw = Math.max(r.ms * scale, 4);
                        const after = bx + bw + 6;
                        // Past the last tick there is no room after the bar: inside if it fits, else before it.
                        const placement = after < 600 ? "after" : bw > 70 ? "inside" : "before";
                        return (
                            <g key={r.name}>
                                <text x={16 + r.depth * 16} y={y + 16} className="dg-mono dg-mono--strong">
                                    {r.depth ? "└ " : ""}
                                    {r.name}
                                </text>
                                {r.attr && (
                                    <text x={16 + r.depth * 16 + (r.depth ? 15 : 0)} y={y + 31} className="dg-label">
                                        {r.attr}
                                    </text>
                                )}
                                <rect x={bx} y={y + 5} width={bw} height={16} rx={4} className={`dg-bar dg-bar--${r.tone}`} />
                                <text
                                    x={placement === "after" ? after : placement === "inside" ? bx + bw - 6 : bx - 6}
                                    y={y + 17}
                                    textAnchor={placement === "after" ? "start" : "end"}
                                    className={placement === "inside" ? "dg-label dg-label--on-bar" : "dg-label"}
                                >
                                    {`${r.ms.toLocaleString("es")} ms`}
                                </text>
                            </g>
                        );
                    })}
                </>
            );
        },
    },

    "hexagonal-ports": {
        width: 720,
        height: 300,
        render: (m) => (
            <>
                <polygon points={hexagon(360, 150, 125)} className="dg-hex" />
                <Label x={360} y={96} anchor="middle" kind="title">Núcleo de aplicación</Label>
                <Label x={360} y={116} anchor="middle" kind="sub">Python puro</Label>
                <Label x={360} y={206} anchor="middle" kind="sub">casos de uso + dominio</Label>
                <Box x={180} y={130} w={110} h={40} title="Puerto" sub="de entrada" tone="accent" />
                <Box x={430} y={130} w={110} h={40} title="Puerto" sub="de salida" tone="accent" />
                <Box x={10} y={126} w={130} h={48} title="Adaptador HTTP" sub="FastAPI" />
                <Box x={580} y={126} w={130} h={48} title="Adaptador DB" sub="PostgreSQL" />
                <Arrow markerId={m} points={[[140, 150], [180, 150]]} />
                <Arrow markerId={m} points={[[580, 150], [540, 150]]} />
                <Label x={360} y={292} anchor="middle" kind="label">las flechas son dependencias: siempre apuntan hacia el núcleo</Label>
            </>
        ),
    },

    "repository-layers": {
        width: 640,
        height: 372,
        render: (m) => (
            <>
                <Box x={120} y={8} w={400} h={56} title="Service layer" sub="casos de uso, lógica de negocio" tone="brand" />
                <Arrow markerId={m} points={[[320, 64], [320, 106]]} label="depende de" labelAt={[330, 90]} labelAnchor="start" />
                <Box
                    x={120}
                    y={106}
                    w={400}
                    h={112}
                    title="UserRepository"
                    sub="interfaz del dominio"
                    mono={["get_by_id(id) → User", "create(user) → User", "update(user) → User"]}
                    tone="accent"
                />
                <Arrow markerId={m} dashed points={[[170, 300], [170, 260], [260, 260], [260, 218]]} />
                <Arrow markerId={m} dashed points={[[470, 300], [470, 260], [380, 260], [380, 218]]} />
                <Label x={320} y={254} anchor="middle" kind="label">implementan</Label>
                <Box x={60} y={300} w={220} h={56} title="SQLRepository" sub="PostgreSQL" />
                <Box x={360} y={300} w={220} h={56} title="MongoRepository" sub="MongoDB" />
            </>
        ),
    },

    "hexagonal-agents-mcp": {
        width: 830,
        height: 340,
        render: (m) => (
            <>
                <rect x={255} y={16} width={330} height={300} rx={18} className="dg-core" />
                <Label x={420} y={132} anchor="middle" kind="title">Núcleo de aplicación</Label>
                <Label x={420} y={152} anchor="middle" kind="sub">Python puro</Label>
                <Label x={420} y={196} anchor="middle" kind="label">casos de uso</Label>
                <Label x={420} y={214} anchor="middle" kind="label">entidades</Label>
                <Label x={420} y={232} anchor="middle" kind="label">eventos de dominio</Label>
                <Box x={170} y={144} w={170} h={44} title="Entrada" mono={["AgentOrchestratorPort"]} tone="accent" />
                <Box x={500} y={70} w={170} h={44} title="Salida" mono={["VectorStorePort"]} tone="accent" />
                <Box x={500} y={218} w={170} h={44} title="Salida" mono={["MCPServerPort"]} tone="accent" />
                <Box x={10} y={144} w={120} h={44} title="FastAPI" sub="endpoint REST" />
                <Box x={705} y={70} w={115} h={44} title="pgvector" sub="embeddings" />
                <Box x={705} y={218} w={115} h={44} title="Servidor MCP" sub="tools externas" />
                <Arrow markerId={m} points={[[130, 166], [170, 166]]} />
                <Arrow markerId={m} points={[[705, 92], [670, 92]]} />
                <Arrow markerId={m} points={[[705, 240], [670, 240]]} />
                <Label x={420} y={334} anchor="middle" kind="label">los adaptadores dependen de los puertos; el núcleo no conoce FastAPI, pgvector ni MCP</Label>
            </>
        ),
    },

    "enterprise-layers-agents": {
        width: 680,
        height: 336,
        render: () => {
            const rows = [
                { y: 40, h: 52, label: "Adaptadores de entrada", sub: "HTTP" },
                { y: 100, h: 84, label: "Aplicación", sub: "casos de uso", add: "+ orquestación de agentes" },
                { y: 192, h: 52, label: "Dominio", sub: "entidades · no cambia", tone: "brand" as const },
                { y: 252, h: 84, label: "Adaptadores de salida", sub: "DB, APIs", add: "+ servidores MCP (contratos de tools)" },
            ];
            const stack = (x: number, withAgents: boolean) =>
                rows.map((r) => {
                    const tall = withAgents && r.add;
                    const title = r.label;
                    return (
                        <g key={`${x}-${r.label}`}>
                            <Box
                                x={x}
                                y={r.y}
                                w={300}
                                h={r.h}
                                title={title}
                                sub={r.sub}
                                tone={r.tone ?? "neutral"}
                                align={tall ? "top" : "center"}
                            />
                            {tall && (
                                <Box x={x + 24} y={r.y + r.h - 36} w={252} h={26} sub={r.add} tone="accent" dashed />
                            )}
                        </g>
                    );
                });
            return (
                <>
                    <Label x={20} y={24}>antes</Label>
                    <Label x={360} y={24} tone="brand">con agentes</Label>
                    {stack(20, false)}
                    {stack(360, true)}
                </>
            );
        },
    },

    "tenancy-pool-bridge-silo": {
        width: 720,
        height: 372,
        render: (m) => {
            const col = (c: number, name: string, where: string, body: React.ReactNode) => (
                <g key={name}>
                    <Label x={c} y={22} anchor="middle" kind="title">{name}</Label>
                    <Box x={c - 100} y={40} w={90} h={30} title="Tenant A" pill />
                    <Box x={c + 10} y={40} w={90} h={30} title="Tenant B" pill />
                    {body}
                    <Label x={c} y={356} anchor="middle" kind="sub">{where}</Label>
                </g>
            );
            const shared = (c: number, tone: "accent" | "neutral", sub: string) => (
                <>
                    <Arrow markerId={m} points={[[c - 55, 70], [c - 55, 112]]} />
                    <Arrow markerId={m} points={[[c + 55, 70], [c + 55, 112]]} />
                    <Box x={c - 100} y={112} w={200} h={56} title="Runtime compartido" sub={sub} tone={tone} />
                </>
            );
            const tools = (c: number) => <Box x={c - 100} y={284} w={200} h={44} title="Tools y datos" sub="de todos los tenants" />;
            return (
                <>
                    {col(120, "Pool", "aislamiento en el código", (
                        <>
                            {shared(120, "accent", "ruteo por tenant_id")}
                            <Arrow markerId={m} points={[[120, 168], [120, 284]]} />
                            <Label x={128} y={222} kind="label">un bug de ruteo</Label>
                            <Label x={128} y={238} kind="label">cruza datos</Label>
                            {tools(120)}
                        </>
                    ))}
                    {col(360, "Bridge", "aislamiento en el gateway", (
                        <>
                            {shared(360, "neutral", "un solo despliegue")}
                            <Arrow markerId={m} points={[[360, 168], [360, 196]]} />
                            <Box x={260} y={196} w={200} h={56} title="Gateway" sub="Cedar + STS por tenant" tone="accent" />
                            <Arrow markerId={m} points={[[360, 252], [360, 284]]} />
                            {tools(360)}
                        </>
                    ))}
                    {col(600, "Silo", "aislamiento en la infraestructura", (
                        <>
                            <Arrow markerId={m} points={[[545, 70], [545, 112]]} />
                            <Arrow markerId={m} points={[[655, 70], [655, 112]]} />
                            <Box x={500} y={112} w={90} h={56} title="Runtime A" sub="IAM" tone="accent" />
                            <Box x={610} y={112} w={90} h={56} title="Runtime B" sub="IAM" tone="accent" />
                            <Arrow markerId={m} points={[[545, 168], [545, 284]]} />
                            <Arrow markerId={m} points={[[655, 168], [655, 284]]} />
                            <Box x={500} y={284} w={90} h={44} title="Datos A" />
                            <Box x={610} y={284} w={90} h={44} title="Datos B" />
                        </>
                    ))}
                </>
            );
        },
    },

    "evals-9-stages": {
        width: 720,
        height: 262,
        render: (m) => {
            const pre = [
                ["1 · Foundation", "¿qué es «bien»?"],
                ["2 · Experiment", "¿qué versión gana?"],
                ["3 · Merge (CI)", "¿rompí algo?"],
                ["4 · Gate (CD)", "¿es seguro salir?"],
            ];
            const prod = [
                ["5 · Canary", "¿rotura silenciosa?"],
                ["6 · Adversary", "¿y si lo atacan?"],
                ["7 · Drift", "¿se desvía?"],
                ["8 · Pulse", "¿funciona ahora?"],
                ["9 · Feedback", "¿cómo mejora?"],
            ];
            const r1 = 30;
            const r2 = 134;
            const h = 56;
            const w1 = 150;
            const g1 = 22;
            const x1 = 32;
            const w2 = 122;
            const g2 = 14;
            const x2 = 32;
            const c1 = (i: number) => x1 + i * (w1 + g1);
            const c2 = (i: number) => x2 + i * (w2 + g2);
            return (
                <>
                    <Label x={x1} y={20} tone="brand">antes de producción</Label>
                    {pre.map(([t, s], i) => (
                        <g key={t}>
                            <Box x={c1(i)} y={r1} w={w1} h={h} title={t} sub={s} tone="brand" />
                            {i < pre.length - 1 && <Arrow markerId={m} points={[[c1(i) + w1, r1 + h / 2], [c1(i + 1), r1 + h / 2]]} />}
                        </g>
                    ))}
                    <Arrow markerId={m} points={[[c1(3) + w1 / 2, r1 + h], [c1(3) + w1 / 2, 106], [c2(0) + w2 / 2, 106], [c2(0) + w2 / 2, r2]]} />
                    <Label x={x2} y={124}>en producción</Label>
                    {prod.map(([t, s], i) => (
                        <g key={t}>
                            <Box x={c2(i)} y={r2} w={w2} h={h} title={t} sub={s} />
                            {i < prod.length - 1 && <Arrow markerId={m} points={[[c2(i) + w2, r2 + h / 2], [c2(i + 1), r2 + h / 2]]} />}
                        </g>
                    ))}
                    <Arrow
                        markerId={m}
                        tone="accent"
                        dashed
                        points={[[c2(4) + w2 / 2, r2 + h], [c2(4) + w2 / 2, 216], [14, 216], [14, r1 + h / 2], [x1, r1 + h / 2]] as Point[]}
                    />
                    <Label x={360} y={240} anchor="middle" kind="label">las fallas que aparecen en producción vuelven como casos del golden set</Label>
                </>
            );
        },
    },

    "agent-loop-harness": {
        width: 700,
        height: 330,
        render: (m) => (
            <>
                <Box x={20} y={120} w={150} h={64} title="Modelo" sub="propone una acción" tone="brand" />
                <rect x={240} y={20} width={230} height={290} rx={14} className="dg-zone dg-zone--accent" />
                <Label x={355} y={46} anchor="middle" kind="title">Harness</Label>
                <Label x={355} y={64} anchor="middle" kind="sub">código aburrido, determinístico</Label>
                {[
                    "retries con backoff",
                    "timeouts y deadlines",
                    "idempotencia",
                    "circuit breakers",
                    "bulkheads",
                    "degradación elegante",
                    "compensación tipo saga",
                ].map((p, i) => (
                    <Box key={p} x={262} y={80 + i * 31} w={186} h={25} sub={p} tone="accent" />
                ))}
                <Box x={540} y={56} w={140} h={48} title="Tools" sub="red, 429, timeouts" />
                <Box x={540} y={128} w={140} h={48} title="APIs externas" sub="payloads truncados" />
                <Box x={540} y={200} w={140} h={48} title="Estado" sub="escrituras, efectos" />
                <Arrow markerId={m} points={[[170, 140], [240, 140]]} label="acción" labelAt={[205, 132]} />
                <Arrow markerId={m} points={[[240, 166], [170, 166]]} label="resultado" labelAt={[205, 184]} />
                <Arrow markerId={m} both points={[[470, 80], [540, 80]]} />
                <Arrow markerId={m} both points={[[470, 152], [540, 152]]} />
                <Arrow markerId={m} both points={[[470, 224], [540, 224]]} />
                <Label x={350} y={326} anchor="middle" kind="label">todo patrón vive en el harness, nunca en el prompt</Label>
            </>
        ),
    },

    "defense-in-depth-k8s": {
        width: 680,
        height: 344,
        render: (m) => {
            const layers = [
                { n: "Capa 1 · NetworkPolicies", d: "qué habla con qué" },
                { n: "Capa 2 · Admission", d: "qué se despliega" },
                { n: "Capa 3 · Secrets", d: "credenciales de vida corta" },
                { n: "Capa 4 · mTLS", d: "identidad entre servicios" },
            ];
            const x = 150;
            const y = 10;
            const w = 520;
            const h = 324;
            const inset = 34;
            return (
                <>
                    {layers.map((l, i) => (
                        <g key={l.n}>
                            <rect
                                x={x + i * inset}
                                y={y + i * inset}
                                width={w - i * 2 * inset}
                                height={h - i * 2 * inset}
                                rx={16}
                                className={`dg-ring dg-ring--${i}`}
                            />
                            <text x={x + i * inset + 14} y={y + i * inset + 21} className="dg-title dg-title--small">
                                {l.n}
                                <tspan className="dg-label" dx={8}>{l.d}</tspan>
                            </text>
                        </g>
                    ))}
                    <Box x={x + 4 * inset} y={y + 4 * inset + 6} w={w - 8 * inset} h={h - 8 * inset - 12} title="Tu servicio" sub="Go en Kubernetes" tone="brand" />
                    <Box x={10} y={150} w={100} h={44} title="Atacante" tone="accent" />
                    <Arrow markerId={m} tone="accent" points={[[110, 172], [150, 172]]} />
                    <Label x={60} y={216} anchor="middle" kind="label">cada capa asume</Label>
                    <Label x={60} y={232} anchor="middle" kind="label">que la anterior cayó</Label>
                </>
            );
        },
    },
};
