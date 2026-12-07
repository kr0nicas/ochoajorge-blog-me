/**
 * Editorial style guard (docs/editorial/guia-de-estilo.md): fails when a post
 * changed since baseRef uses negative-contrast constructions such as
 * "no es X, es Y" or "no se trata de X sino de Y".
 *
 * Usage: node scripts/check-style.mjs [baseRef]   (default origin/develop)
 *        node scripts/check-style.mjs --files a.mdx b.mdx
 */
import fs from "node:fs";
import { execFileSync } from "node:child_process";

export const PATTERNS = [
    /\bno (?:es|son|era|eran|fue|será) [^.;:!?\n]{1,80}?[,;:—–-]\s*(?:es|son|era|eran|fue|será|sino)\b/i,
    /\bno se trata de [^.;!?\n]{1,80}?\bsino\b/i,
    /\bmás que [^.;!?\n]{1,60}?,\s*(?:es|son)\b/i,
    /\bit'?s not [^.;!?\n]{1,80}?[,;:—–-]\s*it'?s\b/i,
    /\bisn'?t (?:about )?[^.;!?\n]{1,80}?[,;:—–-]\s*(?:it'?s|but)\b/i,
];

/** Return [{ line, text }] for every offending line outside code fences. */
export function findViolations(source) {
    const hits = [];
    let inFence = false;
    source.split("\n").forEach((text, i) => {
        if (/^\s*```/.test(text)) inFence = !inFence;
        if (inFence) return;
        if (PATTERNS.some((re) => re.test(text))) hits.push({ line: i + 1, text: text.trim().slice(0, 140) });
    });
    return hits;
}

function changedPosts(baseRef) {
    return execFileSync("git", ["diff", "--name-only", "--diff-filter=ACMR", `${baseRef}...HEAD`], { encoding: "utf-8" })
        .split("\n")
        .filter((f) => /^content\/posts\/.+\.mdx$/.test(f));
}

if (process.argv[1]?.endsWith("check-style.mjs")) {
    const args = process.argv.slice(2);
    const files = args[0] === "--files" ? args.slice(1) : changedPosts(args[0] ?? "origin/develop");
    let failed = 0;
    for (const file of files) {
        for (const hit of findViolations(fs.readFileSync(file, "utf-8"))) {
            console.error(`${file}:${hit.line}  ${hit.text}`);
            failed++;
        }
    }
    if (failed) {
        console.error(`\n${failed} construcción(es) "no es X, es Y". Reescribe afirmando lo que algo es.`);
        process.exit(1);
    }
    console.log(`Style check passed (${files.length} post(s)).`);
}
