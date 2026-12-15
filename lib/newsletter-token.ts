import { createHmac, timingSafeEqual } from "node:crypto";

/** Confirmation links expire after 48 hours. */
const TOKEN_TTL_MS = 48 * 60 * 60 * 1000;

export interface NewsletterTokenPayload {
	email: string;
	lang: "es" | "en";
	exp: number;
}

function sign(data: string, secret: string): string {
	return createHmac("sha256", secret).update(data).digest("base64url");
}

/** Signed, stateless token for the double opt-in confirmation link. */
export function createConfirmToken(email: string, lang: "es" | "en", secret: string): string {
	const payload: NewsletterTokenPayload = { email, lang, exp: Date.now() + TOKEN_TTL_MS };
	const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
	return `${data}.${sign(data, secret)}`;
}

/** Returns the payload when the signature is valid and the token has not expired. */
export function verifyConfirmToken(token: string, secret: string): NewsletterTokenPayload | null {
	const [data, signature] = token.split(".");
	if (!data || !signature) return null;

	const expected = Buffer.from(sign(data, secret));
	const received = Buffer.from(signature);
	if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;

	try {
		const payload = JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as NewsletterTokenPayload;
		if (typeof payload.email !== "string" || typeof payload.exp !== "number") return null;
		if (payload.exp < Date.now()) return null;
		return { email: payload.email, lang: payload.lang === "en" ? "en" : "es", exp: payload.exp };
	} catch {
		return null;
	}
}
