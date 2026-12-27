"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { track } from "@vercel/analytics";
import { Mail, ArrowRight, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { getNewsletterFormToken, subscribeToNewsletter } from "@/lib/actions/newsletter";
import type { AnalyticsEvent } from "@/lib/analytics-events";

/* ── Submit button (reads formStatus internally) ──────────────── */
function SubmitButton({ lang }: { lang: string }) {
    const { pending } = useFormStatus();
    const isSpanish = lang === "es";

    return (
        <button
            type="submit"
            disabled={pending}
            className="group flex h-11 shrink-0 items-center gap-2 rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-[var(--text-on-brand)] shadow-[var(--shadow-brand-sm)] transition-all duration-200 hover:bg-[var(--brand-dark)] hover:shadow-[var(--shadow-brand)] disabled:cursor-not-allowed disabled:opacity-60"
        >
            {pending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
                <>
                    {isSpanish ? "Suscribirse" : "Subscribe"}
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </>
            )}
        </button>
    );
}

/* ── Honeypot: hidden from people and assistive tech, bots fill it ── */
function Honeypot() {
    return (
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>
                Website
                <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
            </label>
        </div>
    );
}

/* ── Anti-bot token: fetched once the form is on screen, renewed after each try ── */
function useFormToken(attempt: unknown) {
    const [token, setToken] = useState("");
    useEffect(() => {
        let active = true;
        getNewsletterFormToken()
            .then((value) => {
                if (active) setToken(value ?? "");
            })
            .catch(() => {
                if (active) setToken("");
            });
        return () => {
            active = false;
        };
    }, [attempt]);
    return token;
}

/* ── Main component ───────────────────────────────────────────── */
interface NewsletterFormProps {
    lang?: string;
    /** compact: single-line inline form. default: full card with description */
    variant?: "compact" | "full";
    /** Distinguishes ids when two compact forms share a page (post + footer) */
    idSuffix?: string;
}

export function NewsletterForm({ lang = "es", variant = "full", idSuffix = "footer" }: NewsletterFormProps) {
    const isSpanish = lang === "es";
    const formRef = useRef<HTMLFormElement>(null);

    const [state, action] = useActionState(subscribeToNewsletter, null);
    const formToken = useFormToken(state);

    const location = variant === "full" ? "home" : idSuffix;

    // Reset form on successful submission. The event carries no email.
    useEffect(() => {
        if (!state?.success) return;
        formRef.current?.reset();
        track("newsletter_submit" satisfies AnalyticsEvent, { location });
    }, [state, location]);

    const inputClasses =
        "h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition-all duration-200 focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/20";

    /* ── Compact variant (inline, for footer/sidebar) ── */
    if (variant === "compact") {
        return (
            <div>
                <form ref={formRef} action={action} className="flex gap-2">
                    <input type="hidden" name="lang" value={lang} />
                    <input type="hidden" name="formToken" value={formToken} />
                    <Honeypot />
                    <label htmlFor={`newsletter-email-compact-${idSuffix}`} className="sr-only">
                        {isSpanish ? "Tu email" : "Your email"}
                    </label>
                    <input
                        type="email"
                        name="email"
                        id={`newsletter-email-compact-${idSuffix}`}
                        required
                        placeholder={isSpanish ? "tu@email.com" : "you@email.com"}
                        className={inputClasses}
                        autoComplete="email"
                    />
                    <SubmitButton lang={lang} />
                </form>
                    {state && (
                        <p
                            role="status"
                            key={state.success ? "ok" : "err"}
                            className={`anim-fade-in mt-2 flex items-center gap-1.5 text-xs font-medium ${state.success ? "text-emerald-500" : "text-red-400"}`}
                        >
                            {state.success ? (
                                <CheckCircle2 className="h-4 w-4" />
                            ) : (
                                <AlertCircle className="h-4 w-4" />
                            )}
                            {state.success ? state.message : state.error}
                        </p>
                    )}
            </div>
        );
    }

    /* ── Full variant (card, for homepage/dedicated section) ── */
    return (
        <section
            id="newsletter"
            className="relative overflow-hidden rounded-2xl border border-[var(--border-brand)] bg-[var(--bg-surface)] p-8 shadow-[var(--shadow-brand-sm)] sm:p-10"
        >
            {/* Decorative glow */}
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(var(--brand-rgb),0.10),transparent_70%)]" />

            <div className="relative">
                {/* Icon */}
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-brand)] bg-[rgba(var(--brand-rgb),0.08)]">
                    <Mail className="h-5 w-5 text-[var(--brand-light)]" />
                </div>

                {/* Heading */}
                <p className="mb-1 text-xs font-bold uppercase tracking-widest text-[var(--brand-light)]">
                    Newsletter
                </p>
                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                    {isSpanish ? "Aprendamos juntos" : "Let's learn together"}
                </h2>
                <p className="mt-3 max-w-xl text-[var(--text-secondary)]">
                    {isSpanish
                        ? "Artículos sobre arquitectura de software, Python, Next.js e IA aplicada. Sin spam, sin relleno — solo contenido que vale tu tiempo."
                        : "Articles on software architecture, Python, Next.js, and applied AI. No spam, no filler — only content worth your time."}
                </p>

                {/* Form */}
                    {state?.success ? (
                        <div
                            role="status"
                            key="success"
                            className="anim-fade-in mt-6 flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-5 py-4"
                        >
                            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                            <p className="text-sm font-medium text-emerald-400">
                                {state.message}
                            </p>
                        </div>
                    ) : (
                        <form
                            key="form"
                            ref={formRef}
                            action={action}
                            className="mt-6"
                        >
                            <input type="hidden" name="lang" value={lang} />
                            <input type="hidden" name="formToken" value={formToken} />
                            <Honeypot />
                            <label htmlFor="newsletter-email-full" className="sr-only">
                                {isSpanish ? "Tu email" : "Your email"}
                            </label>
                            <div className="flex flex-col gap-3 sm:flex-row">
                                <input
                                    type="email"
                                    name="email"
                                    id="newsletter-email-full"
                                    required
                                    placeholder={isSpanish ? "tu@email.com" : "you@email.com"}
                                    className={`${inputClasses} sm:flex-1`}
                                    autoComplete="email"
                                />
                                <SubmitButton lang={lang} />
                            </div>

                            {/* Error */}
                                {state?.success === false && (
                                    <p
                                        role="alert"
                                        className="anim-fade-in mt-2 flex items-center gap-1.5 text-xs text-red-400"
                                    >
                                        <AlertCircle className="h-4 w-4" />
                                        {state.error}
                                    </p>
                                )}

                            <p className="mt-3 text-xs text-[var(--text-muted)]">
                                {isSpanish
                                    ? "Sin spam. Cancela cuando quieras."
                                    : "No spam. Unsubscribe anytime."}
                            </p>
                        </form>
                    )}
            </div>
        </section>
    );
}
