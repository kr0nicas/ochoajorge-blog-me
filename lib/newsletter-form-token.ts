import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/** A person needs a few seconds to read the box and type an address. */
export const MIN_FILL_MS = 3_000;
/** A form left open longer than this gets a fresh token on the next try. */
export const FORM_TOKEN_TTL_MS = 6 * 60 * 60 * 1000;

/**
 * Domain prefix so a form token can never pass as a confirmation token
 * (both are signed with NEWSLETTER_SECRET).
 */
const DOMAIN = "newsletter-form:v1:";

function sign(data: string, secret: string): string {
	return createHmac("sha256", secret).update(DOMAIN + data).digest("base64url");
}

/**
 * Signed token handed to the browser when the form loads: issue time plus a
 * random nonce. Bots that post straight to the server action never run the
 * page's JavaScript, so they arrive without one.
 */
export function createFormToken(secret: string, now = Date.now()): string {
	const data = `${now.toString(36)}.${randomBytes(12).toString("base64url")}`;
	return `${data}.${sign(data, secret)}`;
}

export type FormTokenCheck =
	| { ok: true; nonce: string }
	| { ok: false; reason: "missing" | "invalid" | "too_fast" | "expired" };

/** Checks the signature and how long ago the form was loaded. */
export function checkFormToken(
	token: string | null | undefined,
	secret: string,
	now = Date.now()
): FormTokenCheck {
	if (!token) return { ok: false, reason: "missing" };
	const parts = token.split(".");
	if (parts.length !== 3) return { ok: false, reason: "invalid" };
	const [issued, nonce, signature] = parts;
	const data = `${issued}.${nonce}`;

	const expected = Buffer.from(sign(data, secret));
	const received = Buffer.from(signature);
	if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
		return { ok: false, reason: "invalid" };
	}

	const issuedAt = parseInt(issued, 36);
	if (!Number.isFinite(issuedAt)) return { ok: false, reason: "invalid" };
	const age = now - issuedAt;
	if (age < MIN_FILL_MS) return { ok: false, reason: "too_fast" };
	if (age > FORM_TOKEN_TTL_MS) return { ok: false, reason: "expired" };
	return { ok: true, nonce };
}
