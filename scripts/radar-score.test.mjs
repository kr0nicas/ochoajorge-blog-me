import assert from "node:assert/strict";
import { scoreItem, rank, socialSignal, toMarkdown } from "./radar-score.mjs";

const perfect = { scores: { pillars: 5, impact: 5, utility: 5, career: 5, novelty: 5, social: 5 } };
assert.equal(scoreItem(perfect), 100);
assert.equal(scoreItem({ scores: {} }), 0);
assert.equal(scoreItem({ ...perfect, flags: { nda: true } }), 80);
assert.equal(scoreItem({ ...perfect, flags: { nda: true, noPrimarySource: true } }), 70);
assert.equal(scoreItem({ scores: { pillars: 1 }, flags: { nda: true } }), 0, "never below 0");
assert.equal(scoreItem({ scores: { pillars: 9 } }), 25, "ratings clamp to 5");

// HN data overrides the agent's social rating
assert.ok(socialSignal({ hn: { points: 1000, comments: 500 }, scores: { social: 0 } }) === 5);
assert.ok(socialSignal({ hn: { points: 150, comments: 20 } }) > 3);
assert.equal(socialSignal({ scores: { social: 2 } }), 2);

const ranked = rank([
    { title: "low", scores: { pillars: 1 } },
    { title: "high", scores: { pillars: 5, impact: 5 } },
    { title: "mid", scores: { pillars: 3 } },
], 2);
assert.deepEqual(ranked.map((r) => r.title), ["high", "mid"]);

const md = toMarkdown([{ title: "A | B", url: "https://x.test", source: "HN", why: "x", score: 50 }], "2026-W49");
assert.match(md, /A \\\| B/);
assert.match(md, /# Radar 2026-W49/);
console.log("radar-score tests passed");

import { findViolations } from "./check-style.mjs";
assert.equal(findViolations("El ruteo no es un detalle, es la arquitectura.").length, 1);
assert.equal(findViolations("No se trata de velocidad sino de control.").length, 1);
assert.equal(findViolations("It's not a model problem, it's a data problem.").length, 1);
assert.equal(findViolations("El agente no es determinista.").length, 0);
assert.equal(findViolations("```\nno es X, es Y\n```").length, 0, "code fences are skipped");
console.log("check-style tests passed");
