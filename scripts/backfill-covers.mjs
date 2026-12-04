import { readdirSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import matter from "gray-matter";

/**
 * Generates a cover for every published post that has none, one post at a
 * time, by running `post:images` (same n8n workflow and style as the existing
 * covers). Needs N8N_IMAGES_WEBHOOK_URL / N8N_IMAGES_WEBHOOK_SECRET, so run it
 * on a machine with access to the n8n instance (mac-dev or Hermes).
 *
 * Usage: npm run post:images:backfill [-- --dry-run] [-- es|en]
 */

const dryRun = process.argv.includes("--dry-run");
const langs = process.argv.slice(2).filter((a) => a === "es" || a === "en");
const contentRoot = path.join(process.cwd(), "content", "posts");

const missing = [];
for (const lang of langs.length ? langs : ["es", "en"]) {
    for (const file of readdirSync(path.join(contentRoot, lang)).sort()) {
        if (!file.endsWith(".mdx")) continue;
        const { data } = matter(readFileSync(path.join(contentRoot, lang, file), "utf8"));
        if (data.draft === true || data.coverImage) continue;
        missing.push({ lang, slug: file.replace(/\.mdx$/, "") });
    }
}

console.log(`[backfill] ${missing.length} post(s) without coverImage.`);
for (const { lang, slug } of missing) console.log(`  ${lang}/${slug}`);
if (dryRun || missing.length === 0) process.exit(0);

const failed = [];
for (const [index, { lang, slug }] of missing.entries()) {
    console.log(`\n[backfill] (${index + 1}/${missing.length}) ${lang}/${slug}`);
    const result = spawnSync(process.execPath, ["scripts/post-images.mjs", slug, lang], {
        stdio: "inherit",
    });
    const { data } = matter(readFileSync(path.join(contentRoot, lang, `${slug}.mdx`), "utf8"));
    if (result.status !== 0 || !data.coverImage) failed.push(`${lang}/${slug}`);
}

console.log(`\n[backfill] covers added: ${missing.length - failed.length}/${missing.length}`);
if (failed.length) {
    console.log("[backfill] still without cover (re-run to retry):");
    for (const item of failed) console.log(`  ${item}`);
}
