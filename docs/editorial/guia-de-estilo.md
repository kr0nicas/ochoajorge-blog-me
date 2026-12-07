# Guía de estilo editorial

Reglas para cualquier agente o persona que escriba en este blog. La corrida
semanal del radar (`.agent/workflows/radar_semanal.md`) las aplica a cada
borrador.

## Posicionamiento

- Autoridad intelectual: el autor comparte lo que construye y lo que lee,
  con criterio propio, para que a otro ingeniero le sirva esta semana.
- **Nunca** nombrar productos propios, clientes ni repos privados. Se
  describen de forma genérica ("un SaaS B2B multi-tenant", "un ERP para pymes").
- **NDA laboral:** nunca mencionar al empleador ni contar sistemas,
  incidentes, métricas o decisiones internas. Todo se presenta como
  conocimiento general o proyecto propio.
- La lista de nombres prohibidos vive en el secreto `BANNED_TERMS` (CI) y
  nunca en este repo, porque es público.

## Líneas editoriales (`type` en el frontmatter)

| Línea | Qué cuenta | Ejemplo de ángulo |
|---|---|---|
| `bitacora` | Algo que el autor construyó: problema, decisión, resultado | "El CI reusa el hook, no una copia" |
| `radar` | Una novedad externa leída como arquitecto: qué cambió, para qué sirve, cómo la usaría el autor, límites | "Ruteo en cascada: el 70% que nunca toca un LLM" |

## Estructura

1. **Gancho** en el primer párrafo con un dato concreto, una cifra o una
   ironía real. Sin preámbulos.
2. **Secciones como decisiones**: cada `##` nombra una decisión o un hallazgo
   ("Decisión 1: sin orquestador") y explica su porqué.
3. **Código propio** (Go, Python o TypeScript) que ilustra el patrón. Nunca
   copiar el código de la fuente.
4. **Cierre fijo**: "Lo que no resuelve", "Cuándo aplicarlo" y "Qué te llevas".
5. **Enlaces internos** a 2-3 posts previos relacionados.
6. Extensión: 1,500 a 2,200 palabras.

## Tono

- Español neutro, directo, ingeniero hablando a ingenieros.
- Frases cortas (menos de 25 palabras). Párrafos de 3 frases como máximo.
- Afirmar lo que algo es. **Prohibidas** las construcciones de contraste
  negativo: "no es X, es Y", "no se trata de X sino de Y", "más que X, Y".
- Sin muletillas de marketing ("revolucionario", "game changer", "sin precedentes").
- Cifras con unidad y fuente. Si un dato no tiene fuente primaria, no va.

## Frontmatter obligatorio

`title`, `description` (150-160 caracteres), `keyPoints` (3 frases de menos
de 180 caracteres), `date`, `tags` (2-5), `pillar` (construir-con-ia,
agentes-en-produccion, arquitectura, seguridad), `type`, `coverImage`,
`coverImageAlt`, `resources` con la fuente primaria. Ver `CLAUDE.md`.
