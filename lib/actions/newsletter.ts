"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { Ratelimit } from "@upstash/ratelimit";
import { Resend } from "resend";
import { getRedis } from "@/lib/redis";
import { siteConfig } from "@/lib/utils";
import { createConfirmToken } from "@/lib/newsletter-token";
import { FORM_TOKEN_TTL_MS, checkFormToken, createFormToken } from "@/lib/newsletter-form-token";
import { NEWSLETTER_FROM, confirmEmail } from "@/lib/newsletter-emails";

/** Max confirmation emails per IP per hour. */
const IP_LIMIT = 3;
/** Max confirmation emails per day across the whole site (protects the Resend quota). */
const DAILY_CAP = 30;
/** One confirmation email per address per day, however many times it is submitted. */
const PER_EMAIL_TTL_SECONDS = 24 * 60 * 60;

type SubscribeResult =
    | { success: true; message: string }
    | { success: false; error: string };

let ipLimiter: Ratelimit | null = null;

/**
 * Server Action the form calls once it is on screen. Returns a signed,
 * timestamped token, or null when the newsletter is not configured.
 */
export async function getNewsletterFormToken(): Promise<string | null> {
    const secret = process.env.NEWSLETTER_SECRET;
    return secret ? createFormToken(secret) : null;
}

/**
 * Server Action: double opt-in. The form only sends a confirmation link;
 * the contact is created (and welcomed) once the link is confirmed in
 * /api/newsletter/confirm. This stops bots from using the form to send
 * mail to addresses that never asked for it.
 */
export async function subscribeToNewsletter(
    _prevState: SubscribeResult | null,
    formData: FormData
): Promise<SubscribeResult> {
    const email = formData.get("email")?.toString().trim().toLowerCase();
    const lang = formData.get("lang")?.toString() === "en" ? "en" : "es";
    const isSpanish = lang === "es";

    // Same answer whether we sent, skipped a repeat or were rate limited:
    // it tells a bot nothing about which addresses got through.
    const pending: SubscribeResult = {
        success: true,
        message: isSpanish
            ? "Revisa tu correo y confirma la suscripción."
            : "Check your inbox to confirm your subscription.",
    };

    // Honeypot: people never see the "website" field; bots fill it. Pretend success.
    if (formData.get("website")?.toString()) return pending;

    if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return {
            success: false,
            error: isSpanish
                ? "Por favor ingresa un email válido."
                : "Please enter a valid email address.",
        };
    }

    const secret = process.env.NEWSLETTER_SECRET;
    const redis = getRedis();
    if (!process.env.RESEND_API_KEY || !secret || !redis) {
        // Fail closed: without the rate limiter the form must not send mail.
        console.error(
            "[Newsletter] RESEND_API_KEY / NEWSLETTER_SECRET / Upstash not configured"
        );
        return {
            success: false,
            error: isSpanish
                ? "El newsletter no está disponible en este momento. Inténtalo más tarde."
                : "The newsletter is unavailable right now. Please try again later.",
        };
    }

    // Anti-bot: the form must have been loaded by a browser that ran its
    // JavaScript, at least a few seconds ago, and each token works once.
    const formCheck = checkFormToken(formData.get("formToken")?.toString(), secret);
    if (!formCheck.ok) {
        console.warn(`[Newsletter] form token rejected: ${formCheck.reason}`);
        if (formCheck.reason === "expired") {
            return {
                success: false,
                error: isSpanish
                    ? "El formulario llevaba mucho tiempo abierto. Inténtalo de nuevo."
                    : "This form was open for a long time. Please try again.",
            };
        }
        return pending;
    }

    try {
        const freshToken = await redis.set(`newsletter:form:${formCheck.nonce}`, 1, {
            nx: true,
            ex: Math.ceil(FORM_TOKEN_TTL_MS / 1000),
        });
        if (!freshToken) {
            console.warn("[Newsletter] form token rejected: reused");
            return pending;
        }

        // Vercel overwrites x-forwarded-for at the edge.
        const ip =
            (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
        ipLimiter ??= new Ratelimit({
            redis,
            limiter: Ratelimit.slidingWindow(IP_LIMIT, "1 h"),
            prefix: "ratelimit:newsletter",
        });
        const { success: ipAllowed } = await ipLimiter.limit(ip);
        if (!ipAllowed) return pending;

        const emailHash = createHash("sha256").update(email).digest("hex");
        const firstToday = await redis.set(`newsletter:pending:${emailHash}`, 1, {
            nx: true,
            ex: PER_EMAIL_TTL_SECONDS,
        });
        if (!firstToday) return pending;

        const dayKey = `newsletter:daily:${new Date().toISOString().slice(0, 10)}`;
        const sentToday = await redis.incr(dayKey);
        if (sentToday === 1) await redis.expire(dayKey, 2 * 24 * 60 * 60);
        if (sentToday > DAILY_CAP) {
            console.warn("[Newsletter] daily confirmation cap reached");
            return pending;
        }

        const token = createConfirmToken(email, lang, secret);
        const confirmUrl = `${siteConfig.url}/api/newsletter/confirm?token=${encodeURIComponent(token)}`;
        const { subject, html } = confirmEmail(lang, confirmUrl);

        // The SDK returns { error } instead of throwing.
        const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
            from: NEWSLETTER_FROM,
            to: email,
            subject,
            html,
        });
        if (error) throw new Error(error.message);

        return pending;
    } catch (err: unknown) {
        console.error("[Newsletter] subscribe error:", err);
        return {
            success: false,
            error: isSpanish
                ? "Algo salió mal. Inténtalo de nuevo más tarde."
                : "Something went wrong. Please try again later.",
        };
    }
}
