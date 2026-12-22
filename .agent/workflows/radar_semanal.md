---
description: Corrida semanal del radar — top 20 noticias puntuadas, 3 posts programados con portada y PR a develop
---

# /radar_semanal

Una sola corrida por semana (domingo por la tarde, hora de El Salvador). Hace
el trabajo que antes repartían cuatro agentes: asistente (recolectar y
puntuar), editor (elegir y redactar), diseñador (portadas) y developer
(validar y entregar). Respeta `AGENTS.md`: todo va por PR a `develop`.

Lee antes de empezar: `docs/editorial/guia-de-estilo.md`,
`docs/editorial/algoritmo-radar.md`, `docs/editorial/fuentes.yml` y `CLAUDE.md`.

Cuida el consumo: no lances subagentes ni workflows; una búsqueda por fuente
basta, y lee a fondo solo las fuentes primarias de los 3 temas elegidos.

## 0. Preparar

```bash
WEEK=$(date -d "next monday" +%G-W%V)   # semana que se publica
git fetch origin
git switch -c "content/radar-${WEEK}" origin/develop
npm ci --no-audit --no-fund
```

## 1. Recolectar (40-60 candidatas de los últimos 7 días)

1. Hacker News: llama a la API de `fuentes.yml` con `{since}` = epoch de hace
   7 días. Guarda título, URL, puntos y comentarios. Si la red bloquea el host,
   usa búsqueda web ("site:news.ycombinator.com" más los temas de la semana).
2. Cada fuente de `fuentes.yml`: lee su página o búscala en la web limitada a
   su dominio. Solo lo publicado en los últimos 7 días.
3. Une duplicados: la misma noticia en varias fuentes suma `mentions`.
4. Descarta lo que no sea tecnología, lo de más de 7 días y lo que ya cubrió
   el blog (`grep -ril "<tema>" content/posts/`).

## 2. Puntuar

Califica cada candidata de 0 a 5 en `pillars`, `impact`, `utility`, `career`,
`novelty` (y `social` si no hay datos de HN), con `why` en una línea en
español. Marca `flags.nda` si contarla acerca al autor a sus productos o a
su empleador, y `flags.noPrimarySource` si no hay fuente primaria.

```bash
npm run radar:score -- /tmp/radar-candidates.json --top 20 --week "$WEEK" --out "docs/radar/${WEEK}.md"
```

## 3. Elegir los 3 temas

- Toma los 3 de mayor puntaje que sostengan un post propio de 1,500+ palabras.
- Si existe `docs/editorial/bitacora-semana.md` con notas del autor de esta
  semana, uno de los 3 es una `bitacora` basada en esas notas (y vacía el
  archivo en el mismo PR). Si no, los 3 son `radar`.
- Evita dos posts del mismo tema o de la misma empresa.

## 4. Redactar

```bash
npm run post:new -- --type radar "Título con la keyword al inicio" es
```

- Sigue la guía de estilo completa: gancho con dato, secciones como
  decisiones, código propio, cierre fijo, 2-3 enlaces internos.
- El ángulo del radar: qué cambió, cómo lo usaría el autor en su forma de
  trabajar, para qué le sirve al lector y sus límites.
- Lee la fuente primaria antes de citar cifras. Ponla en `resources`.
- Nunca nombres productos propios, clientes ni el empleador. Nunca cuentes
  trabajo interno: lo propio se presenta como proyecto personal genérico.
- Frontmatter: `keyPoints` (3), `pillar`, `type`, `tags` (usa los existentes,
  ver `lib/tags.ts`), sin `series` salvo que continúe una serie; si continúa,
  agrega el slug a un bloque de `lib/series.ts`.
- Fechas: martes, jueves y sábado de la semana `WEEK`, con `draft: false`.
  Una fecha futura con `draft: false` queda programada: se oculta en
  producción hasta ese día y el rebuild diario la libera.

## 5. Portadas

Una por post, con un concepto visual (metáfora, objetos), nunca el título:

```bash
npm run cover:new -- <slug> "<concepto visual en inglés>"
```

Agrega `coverImage: "/og-images/<slug>.jpg"` y `coverImageAlt` (español, qué
se ve). Si `cover:new` sale con código 2 (falta `GEMINI_API_KEY` o Gemini
falló, p. ej. 429 por cuota), dejó una portada geométrica provisional sin
texto: no reintentes en bucle, descríbela en `coverImageAlt` y dilo en el PR
para que el autor la reemplace.

## 6. Validar

```bash
npm run check:style
BANNED_TERMS="${BANNED_TERMS:-}" npm run check:terms   # el CI lo corre con el secreto
npm run seo:audit es
npm run build
```

Corrige y vuelve a correr solo lo que falló.

## 7. Entregar

1. Commit `content(posts): radar ${WEEK}` y push de la rama.
2. PR con base `develop` (`gh api repos/kr0nicas/ochoajorge-blog-me/pulls`),
   con estas secciones:
   - **Posts de la semana**: tabla fecha · título · tipo · puntaje · fuente.
   - **Las 20 noticias**: el contenido de `docs/radar/${WEEK}.md`.
   - **Para revisar**: dudas de NDA, datos sin confirmar, portadas faltantes.
3. Asigna el PR a `kr0nicas`.
4. Termina con un resumen de 5 líneas: link al PR, los 3 posts con su fecha y
   las 3 noticias más importantes de la semana.
