/**
 * Weekly radar ranking. Reads candidate news items scored per criterion (0-5)
 * by the agent, computes a reproducible 0-100 score and writes the top N as
 * Markdown. Algorithm: docs/editorial/algoritmo-radar.md
 *
 * Usage:
 *   node scripts/radar-score.mjs <candidates.json> [--top 20] [--out docs/radar/2026-w49.md] [--week 2026-W49]
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const WEIGHTS = { pillars: 25, impact: 20, utility: 15, career: 15, social: 15, novelty: 10 };
export const PENALTIES = { nda: 20, noPrimarySource: 10 };

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

/** Social signal on a 0-5 scale from Hacker News data and cross-source mentions. */
export function socialSignal(item) {
    const points = item.hn?.points ?? 0;
    const comments = item.hn?.comments ?? 0;
    const mentions = Math.max(1, item.mentions ?? 1);
    if (points <= 0) return clamp(item.scores?.social ?? 0, 0, 5);
    return clamp(Math.log10(points) * 1.5 + Math.log10(comments + 1) * 0.5 + (mentions - 1), 0, 5);
}

export function scoreItem(item) {
    const s = { ...(item.scores ?? {}), social: socialSignal(item) };
    let total = 0;
    for (const [key, weight] of Object.entries(WEIGHTS)) {
        total += (clamp(Number(s[key] ?? 0), 0, 5) / 5) * weight;
    }
    for (const [flag, penalty] of Object.entries(PENALTIES)) {
        if (item.flags?.[flag]) total -= penalty;
    }
    return Math.round(clamp(total, 0, 100) * 10) / 10;
}

export function rank(items, top = 20) {
    return items
        .map((item) => ({ ...item, score: scoreItem(item) }))
        .sort((a, b) => b.score - a.score || (b.hn?.points ?? 0) - (a.hn?.points ?? 0))
        .slice(0, top);
}

const cell = (text) => String(text ?? "").replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();

export function toMarkdown(ranked, week) {
    const lines = [
        `# Radar ${week}: las ${ranked.length} noticias de la semana`,
        "",
        "Puntaje 0-100 según `docs/editorial/algoritmo-radar.md`.",
        "",
        "| # | Puntaje | Noticia | Fuente | Por qué importa |",
        "|---|---|---|---|---|",
    ];
    ranked.forEach((item, i) => {
        lines.push(
            `| ${i + 1} | ${item.score} | [${cell(item.title)}](${item.url}) | ${cell(item.source)} | ${cell(item.why)} |`
        );
    });
    return lines.join("\n") + "\n";
}

function isoWeek(date = new Date()) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const day = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - day);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const week = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
    return `${d.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

function main(argv) {
    const [file, ...rest] = argv;
    if (!file) {
        console.error("Usage: node scripts/radar-score.mjs <candidates.json> [--top 20] [--out file.md] [--week 2026-W49]");
        process.exit(1);
    }
    const opt = (name) => {
        const i = rest.indexOf(name);
        return i === -1 ? undefined : rest[i + 1];
    };
    const items = JSON.parse(fs.readFileSync(file, "utf-8"));
    if (!Array.isArray(items)) throw new Error("candidates file must be a JSON array");
    const ranked = rank(items, Number(opt("--top") ?? 20));
    const md = toMarkdown(ranked, opt("--week") ?? isoWeek());
    const out = opt("--out");
    if (out) {
        fs.mkdirSync(path.dirname(out), { recursive: true });
        fs.writeFileSync(out, md);
        console.log(`Wrote ${ranked.length} items to ${out}`);
    } else {
        process.stdout.write(md);
    }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
