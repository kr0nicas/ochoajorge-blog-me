/**
 * Generate a text-free cover for a post with the Gemini image API and save it
 * as public/og-images/<slug>.jpg (1280x720). Replaces the n8n webhook flow.
 *
 * Usage:
 *   GEMINI_API_KEY=... node scripts/generate-cover.mjs <slug> "<visual concept>" [es|en]
 *
 * The concept describes the image (objects, metaphor), never the title text.
 * Without GEMINI_API_KEY (or if the API fails) it renders a provisional
 * text-free geometric cover in the brand palette, seeded by the slug, so the
 * post still ships with an image. Re-run with the key to replace it.
 *
 * Exit codes: 0 = Gemini cover saved; 1 = usage error; 2 = provisional cover
 * saved (no key, API error such as 429, or no image). Callers that chain with
 * `&&` stop on 2 on purpose: a provisional cover still has to be replaced.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const MODEL = process.env.GEMINI_IMAGE_MODEL ?? "gemini-2.5-flash-image";
const BRAND_STYLE =
    "Minimal editorial 3D render in a clean Swiss-design magazine style. " +
    "Soft studio light, neutral off-white or charcoal background, matte acrylic and glass materials. " +
    "Palette: white and black with electric blue #0d40f5 as the core element and signal orange #ff5c39 as the single critical point. " +
    "Abstract and conceptual rather than literal. Wide 16:9 composition with generous negative space. " +
    "Absolutely no text, letters, numbers, logos or user interfaces in the image.";

const [slug, concept] = process.argv.slice(2);
if (!slug || !concept || !/^[a-z0-9-]+$/.test(slug)) {
    console.error('Usage: node scripts/generate-cover.mjs <slug> "<visual concept>"');
    process.exit(1);
}

try {
    process.loadEnvFile(".env.local");
} catch {
    // no .env.local: the key must come from the environment
}
const outDir = path.join(process.cwd(), "public", "og-images");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, `${slug}.jpg`);

const EXIT_PROVISIONAL = 2;

/** Deterministic PRNG seeded from the slug. */
function seeded(text) {
    let h = 2166136261;
    for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) % 10000) / 10000;
}

/** Text-free geometric cover: charcoal field, blue blocks, one orange point. */
async function provisionalCover(reason) {
    const rnd = seeded(slug);
    const blocks = Array.from({ length: 7 }, (_, i) => {
        const w = 90 + rnd() * 220;
        const h = 60 + rnd() * 160;
        const x = 140 + rnd() * 900;
        const y = 90 + rnd() * 460;
        const o = (0.35 + rnd() * 0.55).toFixed(2);
        const fill = i % 3 === 0 ? "#f4f3ef" : "#0d40f5";
        return `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="10" fill="${fill}" fill-opacity="${o}"/>`;
    }).join("");
    const cx = 260 + rnd() * 760;
    const cy = 180 + rnd() * 360;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720">
<rect width="1280" height="720" fill="#141416"/>
<g stroke="#2a2a2e" stroke-width="1">${Array.from({ length: 15 }, (_, i) => `<line x1="${i * 90}" y1="0" x2="${i * 90}" y2="720"/>`).join("")}</g>
${blocks}
<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="34" fill="#ff5c39"/>
</svg>`;
    await sharp(Buffer.from(svg)).jpeg({ quality: 85 }).toFile(outFile);
    console.warn(`[cover] ${reason} — saved a provisional geometric cover. Re-run with GEMINI_API_KEY to replace it.`);
    console.log(`coverImage: "/og-images/${slug}.jpg"`);
    process.exit(EXIT_PROVISIONAL);
}

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) await provisionalCover("GEMINI_API_KEY not set");

const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({
        contents: [{ parts: [{ text: `${BRAND_STYLE}\n\nConcept: ${concept}` }] }],
        generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "16:9" } },
    }),
});

if (!res.ok) {
    console.error(`[cover] Gemini responded ${res.status}: ${(await res.text()).slice(0, 300)}`);
    await provisionalCover(`Gemini error ${res.status}`);
}
const body = await res.json();
const part = body.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
if (!part) await provisionalCover("Gemini returned no image");
await sharp(Buffer.from(part.inlineData.data, "base64"))
    .resize(1280, 720, { fit: "cover" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(outFile);

console.log(`[cover] Saved ${path.relative(process.cwd(), outFile)}`);
console.log(`coverImage: "/og-images/${slug}.jpg"`);
