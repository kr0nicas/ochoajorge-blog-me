import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("./generate-cover.mjs", import.meta.url));
const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "cover-test-"));
const env = { ...process.env };
delete env.GEMINI_API_KEY;

const run = (...args) => spawnSync(process.execPath, [script, ...args], { cwd, env, encoding: "utf8" });

try {
    // Without a key the post still gets an image, but the caller must learn it is provisional.
    const provisional = run("test-post", "a single orange sphere");
    assert.equal(provisional.status, 2, provisional.stderr);
    assert.match(provisional.stderr, /provisional geometric cover/);
    assert.ok(fs.statSync(path.join(cwd, "public/og-images/test-post.jpg")).size > 0);

    assert.equal(run().status, 1, "usage error");
    assert.equal(run("Bad Slug", "x").status, 1, "slug validation");
} finally {
    fs.rmSync(cwd, { recursive: true, force: true });
}

console.log("generate-cover: ok");
