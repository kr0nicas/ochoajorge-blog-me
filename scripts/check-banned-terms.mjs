import fs from "fs";
import { execFileSync } from "child_process";

/**
 * Editorial guard: fails when a changed post mentions a banned term
 * (e.g. the author's own product names).
 *
 * The list never lives in this public repo. It comes from the BANNED_TERMS
 * environment variable (a GitHub Actions secret): one term per line or
 * comma-separated. Output never prints the matched term, only its index,
 * so CI logs do not leak the list.
 *
 * Usage:
 *   BANNED_TERMS="foo,bar" node scripts/check-banned-terms.mjs [baseRef]
 *   baseRef defaults to origin/develop; only files changed since it are checked.
 */

const raw = process.env.BANNED_TERMS ?? "";
const terms = raw
    .split(/[\n,]/)
    .map((t) => t.trim())
    .filter(Boolean);

if (terms.length === 0) {
    console.log("BANNED_TERMS not set; skipping editorial check.");
    process.exit(0);
}

const baseRef = process.argv[2] ?? "origin/develop";
let changed;
try {
    changed = execFileSync("git", ["diff", "--name-only", "--diff-filter=ACMR", `${baseRef}...HEAD`], {
        encoding: "utf-8",
    })
        .split("\n")
        .filter((f) => /^content\/(posts|social)\/.+\.(mdx|md)$/.test(f));
} catch (err) {
    console.error(`Could not diff against ${baseRef}:`, err.message);
    process.exit(1);
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const patterns = terms.map((t) => new RegExp(`(^|[^\\p{L}\\p{N}])${escape(t)}(?=$|[^\\p{L}\\p{N}])`, "iu"));

let hits = 0;
for (const file of changed) {
    if (!fs.existsSync(file)) continue;
    const lines = fs.readFileSync(file, "utf-8").split("\n");
    lines.forEach((line, i) => {
        patterns.forEach((re, idx) => {
            if (re.test(line)) {
                hits++;
                console.log(`${file}:${i + 1}  banned term #${idx + 1}`);
            }
        });
    });
}

console.log(`Checked ${changed.length} changed post file(s) against ${terms.length} term(s).`);
if (hits > 0) {
    console.error(`${hits} banned-term match(es). Rewrite those lines without naming the product.`);
    process.exit(1);
}
