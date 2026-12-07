# Algoritmo de peso del radar

Cada candidata de la semana recibe un puntaje de 0 a 100. El agente califica
cada criterio de 0 a 5 con una línea de justificación; `scripts/radar-score.mjs`
calcula el total, así el ranking es reproducible y auditable.

| Criterio | Peso | Qué mide (5 = máximo) |
|---|---|---|
| `pillars` | 25 | Toca un pilar: construir con IA, agentes en producción, arquitectura, seguridad |
| `impact` | 20 | Cambia cómo se construye software: modelo nuevo, protocolo, incidente, release mayor |
| `utility` | 15 | Un lector puede aplicarlo esta semana con código o una decisión de arquitectura |
| `career` | 15 | Muestra habilidades que buscan los reclutadores: agentes, arquitectura, seguridad, Go, Python |
| `social` | 15 | Señal social (ver abajo) |
| `novelty` | 10 | No está cubierto en el blog (comparar contra títulos y tags existentes) |

Total = Σ (calificación / 5 × peso) − penalizaciones, acotado a [0, 100].

**Señal social** se calcula en el script cuando hay datos de Hacker News:
`min(5, log10(puntos) × 1.5 + log10(comentarios + 1) × 0.5 + (menciones − 1))`.
Sin datos de HN el agente la califica a mano (menciones en varias fuentes).

**Penalizaciones**

| Flag | Puntos | Cuándo |
|---|---|---|
| `nda` | −20 | Contarlo acerca al autor a sus productos o a su empleador |
| `noPrimarySource` | −10 | Rumor, filtración o nota sin fuente primaria |

**Filtros previos**: se descarta lo publicado hace más de 7 días y lo que
no tenga relación con tecnología.

**Selección de posts**: de las 20 mejores, el agente toma las 3 de mayor
puntaje que puedan sostener un post de 1,500 palabras con un ángulo propio
(`radar`). Si la semana tuvo trabajo propio publicable, una de las 3 se
cambia por una `bitacora`.

## Formato de entrada del script

```json
[{ "title": "…", "url": "…", "source": "Hacker News", "publishedAt": "2026-12-05",
   "hn": { "points": 812, "comments": 340 }, "mentions": 2,
   "scores": { "pillars": 5, "impact": 4, "utility": 4, "career": 4, "novelty": 3 },
   "why": "Una línea: por qué importa.",
   "flags": { "nda": false, "noPrimarySource": false } }]
```
