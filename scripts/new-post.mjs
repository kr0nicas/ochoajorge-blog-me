import fs from "fs";
import path from "path";

/**
 * Script to scaffold a new localized MDX post with proper frontmatter.
 * Usage:
 *   npm run post:new -- "Post Title"
 *   npm run post:new -- "Post Title" en
 *   npm run post:new -- --lang es "Titulo del post"
 *   npm run post:new -- --type bitacora "Titulo del post"
 *   npm run post:new -- --type radar "Titulo del post" en
 *
 * Types:
 *   bitacora  project log: context, decision, result, next step
 *   radar     new tech: what shipped, what it is for, how I would use it, limits
 *   (none)    generic technical post
 */

const SUPPORTED_LOCALES = ["es", "en"];
const SUPPORTED_TYPES = ["bitacora", "radar"];

const rawArgs = process.argv.slice(2);
const args = [...rawArgs];

const typeFlagIndex = args.findIndex((arg) => arg === "--type" || arg === "-t");
let postType = null;

if (typeFlagIndex !== -1) {
    const maybeType = args[typeFlagIndex + 1];
    if (!maybeType || !SUPPORTED_TYPES.includes(maybeType)) {
        console.error(`Invalid or missing type. Use: ${SUPPORTED_TYPES.join(" | ")}`);
        process.exit(1);
    }
    postType = maybeType;
    args.splice(typeFlagIndex, 2);
}

const langFlagIndex = args.findIndex((arg) => arg === "--lang" || arg === "-l");
let locale = "es";

if (langFlagIndex !== -1) {
    const maybeLocale = args[langFlagIndex + 1];
    if (!maybeLocale || !SUPPORTED_LOCALES.includes(maybeLocale)) {
        console.error("Invalid or missing locale. Use: es | en");
        process.exit(1);
    }
    locale = maybeLocale;
    args.splice(langFlagIndex, 2);
} else {
    const maybeLocale = args[args.length - 1];
    if (maybeLocale && SUPPORTED_LOCALES.includes(maybeLocale)) {
        locale = maybeLocale;
        args.pop();
    }
}

const title = args.join(" ").trim();

if (!title) {
    console.error('Please provide a title: npm run post:new -- "My Post Title" [es|en]');
    process.exit(1);
}

// Strip accents first (á → a, ñ → n); otherwise \w drops them and
// "producción" becomes "produccin".
const slug = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

const date = new Date().toISOString().split("T")[0];
const localeDir = path.join(process.cwd(), "content/posts", locale);
const filePath = path.join(localeDir, `${slug}.mdx`);

if (fs.existsSync(filePath)) {
    console.error(`Post already exists: ${filePath}`);
    process.exit(1);
}

if (!fs.existsSync(localeDir)) {
    fs.mkdirSync(localeDir, { recursive: true });
}

const BODIES = {
    bitacora: {
        es: `## Contexto

Qué estaba construyendo y qué problema apareció esta semana.

## La decisión

Opciones que consideré y por qué elegí una. Incluye el criterio, no solo el resultado.

## Resultado

Qué cambió: números, tiempos, errores que desaparecieron o aparecieron.

## Lo que aprendí

La lección transferible para alguien que construye algo parecido.

## Siguiente paso

Qué viene y qué queda abierto.
`,
        en: `## Context

What I was building and what problem showed up this week.

## The decision

Options I considered and why I picked one. Include the criteria, not just the outcome.

## Result

What changed: numbers, timings, errors that went away or appeared.

## What I learned

The transferable lesson for someone building something similar.

## Next step

What comes next and what remains open.
`,
    },
    radar: {
        es: `## Qué salió

La novedad en dos o tres frases, con enlace a la fuente oficial.

## Para qué sirve

El problema concreto que resuelve y para quién.

## Cómo lo usaría

Un caso práctico en mi trabajo y uno para el lector.

## Límites

Madurez, costos, riesgos y lo que todavía no hace.

## Veredicto

Probar ahora, observar o ignorar, y por qué.
`,
        en: `## What shipped

The news in two or three sentences, with a link to the official source.

## What it is for

The concrete problem it solves and for whom.

## How I would use it

One practical case in my work and one for the reader.

## Limits

Maturity, cost, risks and what it does not do yet.

## Verdict

Try now, watch or ignore, and why.
`,
    },
};

const GENERIC_BODY = `## Problem

Describe the context and why this topic matters.

## Core Concept

Break down the main idea.

## Implementation

Provide real-world, production-ready code examples.

\`\`\`python
# Example code
def solve_problem():
    pass
\`\`\`

## Lessons Learned

Summary of key takeaways.

## Conclusion

Wrap up and point to related articles.
`;

const DEFAULT_TAGS = {
    bitacora: '["bitacora", "ingenieria-software"]',
    radar: '["radar", "ia"]',
};

const body = postType ? BODIES[postType][locale] : GENERIC_BODY;
const tags = postType ? DEFAULT_TAGS[postType] : '["architecture", "software-engineering"]';
const typeLine = postType ? `type: "${postType}" # bitacora | radar\n` : "";

const template = `---
title: "${title}"
description: "Write a 150-160 character summary for SEO and social preview."
keyPoints: # 3 takeaways shown above the post: one sentence each, under 180 chars, author's voice
  - "First takeaway."
  - "Second takeaway."
  - "Third takeaway."
date: "${date}" # publish date; a future date schedules the post (needs draft: false)
tags: ${tags}
pillar: "construir-con-ia" # one of: construir-con-ia | agentes-en-produccion | arquitectura | seguridad
${typeLine}lang: "${locale}"
draft: true
featured: false
---

${body}`;

try {
    fs.writeFileSync(filePath, template);
    console.log(`Created: content/posts/${locale}/${slug}.mdx`);
    console.log("Next steps:");
    console.log("1. Update description (150-160 chars)");
    console.log("2. Complete content and optional series/coverImage");
    console.log("3. Run npm run seo:audit");
    console.log("4. Set draft: false when ready (a future date schedules it)");
} catch (err) {
    console.error("Failed to create post:", err);
}
