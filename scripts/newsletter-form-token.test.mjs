import assert from "node:assert/strict";
import {
	FORM_TOKEN_TTL_MS,
	MIN_FILL_MS,
	checkFormToken,
	createFormToken,
} from "../lib/newsletter-form-token.ts";
import { createConfirmToken } from "../lib/newsletter-token.ts";

const SECRET = "test-secret-with-enough-length";
const t0 = Date.UTC(2026, 11, 17, 12, 0, 0);

const token = createFormToken(SECRET, t0);

// A person who waits a few seconds passes, and gets the nonce back.
const ok = checkFormToken(token, SECRET, t0 + MIN_FILL_MS + 500);
assert.equal(ok.ok, true);
assert.ok(ok.ok && ok.nonce.length > 10);

// Too fast, expired, missing, wrong secret, tampered.
assert.deepEqual(checkFormToken(token, SECRET, t0 + 500), { ok: false, reason: "too_fast" });
assert.deepEqual(checkFormToken(token, SECRET, t0 - 60_000), { ok: false, reason: "too_fast" });
assert.deepEqual(checkFormToken(token, SECRET, t0 + FORM_TOKEN_TTL_MS + 1), { ok: false, reason: "expired" });
assert.deepEqual(checkFormToken("", SECRET, t0), { ok: false, reason: "missing" });
assert.deepEqual(checkFormToken(undefined, SECRET, t0), { ok: false, reason: "missing" });
assert.deepEqual(checkFormToken(token, "other-secret", t0 + 5_000), { ok: false, reason: "invalid" });
const [, nonce, sig] = token.split(".");
const forged = `${(t0 - 10 * 60_000).toString(36)}.${nonce}.${sig}`;
assert.deepEqual(checkFormToken(forged, SECRET, t0 + 5_000), { ok: false, reason: "invalid" });
assert.deepEqual(checkFormToken("a.b", SECRET, t0), { ok: false, reason: "invalid" });

// Two tokens never share a nonce.
const other = createFormToken(SECRET, t0);
assert.notEqual(other.split(".")[1], nonce);

// A confirmation-link token is not accepted as a form token.
const confirm = createConfirmToken("someone@example.com", "es", SECRET);
assert.equal(checkFormToken(confirm, SECRET, Date.now() + 5_000).ok, false);

console.log("newsletter-form-token: all checks passed");
