import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { verifyConfirmToken } from "@/lib/newsletter-token";
import { NEWSLETTER_FROM, welcomeEmail } from "@/lib/newsletter-emails";

// Resend audiences became segments with the same id.
const SEGMENT_ID = process.env.RESEND_AUDIENCE_ID ?? "";

const TEXT = {
	es: {
		title: "Confirma tu suscripción",
		button: "Sí, suscribirme",
		done: "¡Listo! Ya estás suscrito. Te llegó un correo de bienvenida.",
		invalid: "El enlace no es válido o venció. Vuelve a suscribirte desde el blog.",
		error: "Algo salió mal. Inténtalo de nuevo más tarde.",
	},
	en: {
		title: "Confirm your subscription",
		button: "Yes, subscribe me",
		done: "Done! You're subscribed. A welcome email is on its way.",
		invalid: "This link is invalid or expired. Please subscribe again from the blog.",
		error: "Something went wrong. Please try again later.",
	},
} as const;

function escapeHtml(value: string): string {
	return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function page(lang: "es" | "en", body: string, status = 200): NextResponse {
	const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${TEXT[lang].title}</title></head><body style="font-family:system-ui,sans-serif;max-width:520px;margin:15vh auto;padding:0 20px;color:#191919">${body}</body></html>`;
	return new NextResponse(html, { status, headers: { "content-type": "text/html; charset=utf-8" } });
}

/**
 * GET only shows a button. Mail scanners open links automatically, so the
 * subscription happens on the POST that a person triggers.
 */
export async function GET(request: NextRequest) {
	const token = request.nextUrl.searchParams.get("token") ?? "";
	const secret = process.env.NEWSLETTER_SECRET ?? "";
	const payload = secret ? verifyConfirmToken(token, secret) : null;
	if (!payload) return page("es", `<p>${TEXT.es.invalid}</p>`, 400);

	const t = TEXT[payload.lang];
	return page(
		payload.lang,
		`<h1 style="font-size:24px">${t.title}</h1>
		<p style="color:#4f4f4f">${escapeHtml(payload.email)}</p>
		<form method="post"><input type="hidden" name="token" value="${escapeHtml(token)}">
		<button type="submit" style="background:#0a66c2;color:#fff;border:0;padding:12px 20px;border-radius:10px;font-weight:600;cursor:pointer">${t.button}</button></form>`
	);
}

export async function POST(request: NextRequest) {
	const form = await request.formData();
	const token = form.get("token")?.toString() ?? "";
	const secret = process.env.NEWSLETTER_SECRET ?? "";
	const payload = secret ? verifyConfirmToken(token, secret) : null;
	if (!payload) return page("es", `<p>${TEXT.es.invalid}</p>`, 400);

	const t = TEXT[payload.lang];
	if (!process.env.RESEND_API_KEY || !SEGMENT_ID) {
		console.error("[Newsletter] RESEND_API_KEY / RESEND_AUDIENCE_ID not configured");
		return page(payload.lang, `<p>${t.error}</p>`, 503);
	}

	const resend = new Resend(process.env.RESEND_API_KEY);
	const { error: contactError } = await resend.contacts.create({
		email: payload.email,
		unsubscribed: false,
		segments: [{ id: SEGMENT_ID }],
	});

	if (contactError) {
		// A second click on the same link: already subscribed, no second welcome.
		if (/already exists/i.test(contactError.message)) {
			return page(payload.lang, `<p>${t.done}</p>`);
		}
		console.error("[Newsletter] contact create error:", contactError);
		return page(payload.lang, `<p>${t.error}</p>`, 502);
	}

	const { subject, html } = welcomeEmail(payload.lang);
	const { error: sendError } = await resend.emails.send({
		from: NEWSLETTER_FROM,
		to: payload.email,
		subject,
		html,
	});
	if (sendError) console.error("[Newsletter] welcome email error:", sendError);

	return page(payload.lang, `<p>${t.done}</p>`);
}
