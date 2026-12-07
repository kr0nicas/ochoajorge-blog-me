/**
 * Generate a text-free cover for a post with the Gemini image API and save it
 * as public/og-images/<slug>.jpg (1280x720). Replaces the n8n webhook flow.
 *
 * Usage:
 *   GEMINI_API_KEY=... node scripts/generate-cover.mjs <slug> "<visual concept>" [es|en]
 *
 * The concept describes the image (objects, metaphor), never the title text.
 * Without GEMINI_API_KEY it exits 0 with a notice; the post then needs a cover
 * before `seo:audit` passes. On success it prints the frontmatter lines to use.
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
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
    console.warn("[cover] GEMINI_API_KEY not set — skipping. Add a cover before publishing.");
    process.exit(0);
}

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
    process.exit(1);
}
const body = await res.json();
const part = body.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
if (!part) {
    console.error("[cover] Gemini returned no image.");
    process.exit(1);
}

const outDir = path.join(process.cwd(), "public", "og-images");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, `${slug}.jpg`);
await sharp(Buffer.from(part.inlineData.data, "base64"))
    .resize(1280, 720, { fit: "cover" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(outFile);

console.log(`[cover] Saved ${path.relative(process.cwd(), outFile)}`);
console.log(`coverImage: "/og-images/${slug}.jpg"`);
