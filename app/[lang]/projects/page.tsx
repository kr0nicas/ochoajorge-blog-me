import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { trackAttrs } from "@/lib/analytics-events";
import { BUILDS } from "@/lib/builds";
import { localizedAlternates } from "@/lib/utils";

function toLocale(lang: string): "es" | "en" {
    return lang === "en" ? "en" : "es";
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
    const { lang } = await params;
    const t = BUILDS[toLocale(lang)];
    return {
        title: t.metaTitle,
        description: t.metaDescription,
        alternates: localizedAlternates(lang, { es: "/projects", en: "/projects" }),
        openGraph: { title: t.metaTitle, description: t.metaDescription, type: "website" },
    };
}

export default async function ProjectsPage({ params }: { params: Promise<{ lang: string }> }) {
    const { lang } = await params;
    const locale = toLocale(lang);
    const t = BUILDS[locale];

    return (
        <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
            {/* ── Headline ─────────────────────────────────────── */}
            <header>
                <p className="text-xs font-bold uppercase tracking-widest text-[var(--brand-light)]">{t.eyebrow}</p>
                <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl">
                    {t.headline} <span className="text-[var(--brand)]">{t.headlineAccent}</span>
                </h1>
                <p className="mt-8 max-w-3xl text-lg leading-relaxed text-[var(--text-secondary)]">{t.lede}</p>
            </header>

            {/* ── Stats ────────────────────────────────────────── */}
            <dl className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {t.stats.map((stat) => (
                    <div key={stat.label} className="rounded-2xl border border-[var(--border)] p-4">
                        <dt className="sr-only">{stat.label}</dt>
                        <dd className="font-display text-2xl font-extrabold tabular-nums text-[var(--text-primary)]">{stat.value}</dd>
                        <dd className="mt-1 text-xs leading-snug text-[var(--text-muted)]">{stat.label}</dd>
                    </div>
                ))}
            </dl>

            {/* ── Cases ────────────────────────────────────────── */}
            <section aria-labelledby="cases-title" className="mt-20">
                <h2 id="cases-title" className="scroll-mt-24 font-display text-3xl font-bold text-[var(--text-primary)]">
                    {t.casesTitle}
                </h2>
                <div className="mt-8 space-y-8">
                    {t.cases.map((item, index) => (
                        <article key={item.title} className="card p-6 sm:p-8">
                            <p className="text-xs font-bold uppercase tracking-widest text-[var(--brand-light)]">
                                {String(index + 1).padStart(2, "0")}
                            </p>
                            <h3 className="mt-2 font-display text-2xl font-bold text-[var(--text-primary)]">{item.title}</h3>
                            <dl className="mt-6 grid gap-6 lg:grid-cols-3">
                                <div>
                                    <dt className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">{t.labels.problem}</dt>
                                    <dd className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{item.problem}</dd>
                                </div>
                                <div>
                                    <dt className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">{t.labels.approach}</dt>
                                    <dd className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{item.approach}</dd>
                                </div>
                                <div>
                                    <dt className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">{t.labels.result}</dt>
                                    <dd className="mt-2 text-sm font-medium leading-relaxed text-[var(--text-primary)]">{item.result}</dd>
                                </div>
                            </dl>
                            {item.decision && (
                                <p className="mt-6 rounded-xl bg-[var(--bg-elevated)] p-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                                    <span className="font-bold text-[var(--text-primary)]">{t.labels.decision}: </span>
                                    {item.decision}
                                </p>
                            )}
                            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
                                {item.stack.map((tech) => (
                                    <li
                                        key={tech}
                                        className="rounded-full border border-[var(--border)] px-3 py-1 text-[11px] font-semibold text-[var(--text-muted)]"
                                    >
                                        {tech}
                                    </li>
                                ))}
                            </ul>
                        </article>
                    ))}
                </div>
            </section>

            {/* ── More ─────────────────────────────────────────── */}
            <section aria-labelledby="more-title" className="mt-20">
                <h2 id="more-title" className="font-display text-2xl font-bold text-[var(--text-primary)]">
                    {t.moreTitle}
                </h2>
                <ul className="mt-6 space-y-3">
                    {t.more.map((line) => (
                        <li key={line} className="flex items-start gap-3 text-[var(--text-secondary)]">
                            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[var(--brand-light)]" />
                            {line}
                        </li>
                    ))}
                </ul>
            </section>

            <div className="mt-20 grid gap-12 lg:grid-cols-2">
                {/* ── AI as a multiplier ───────────────────────── */}
                <section aria-labelledby="ai-title">
                    <h2 id="ai-title" className="font-display text-2xl font-bold text-[var(--text-primary)]">
                        {t.aiTitle}
                    </h2>
                    <p className="mt-3 text-[var(--text-secondary)]">{t.aiIntro}</p>
                    <ol className="mt-6 space-y-4">
                        {t.aiSteps.map((step, index) => (
                            <li key={step.title} className="flex gap-4">
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-xs font-bold text-[var(--text-on-brand)]">
                                    {index + 1}
                                </span>
                                <div>
                                    <p className="font-semibold text-[var(--text-primary)]">{step.title}</p>
                                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{step.body}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                    <p className="mt-6 text-sm font-medium text-[var(--text-primary)]">{t.aiOutcome}</p>
                </section>

                {/* ── Why hire me ──────────────────────────────── */}
                <section aria-labelledby="why-title">
                    <h2 id="why-title" className="font-display text-2xl font-bold text-[var(--text-primary)]">
                        {t.whyTitle}
                    </h2>
                    <ul className="mt-6 space-y-4">
                        {t.why.map((item) => (
                            <li key={item.title}>
                                <p className="font-semibold text-[var(--text-primary)]">{item.title}</p>
                                <p className="mt-1 text-sm text-[var(--text-secondary)]">{item.body}</p>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>

            {/* ── CTA ──────────────────────────────────────────── */}
            <section className="card mt-20 p-8 text-center sm:p-12">
                <h2 className="font-display text-3xl font-bold text-[var(--text-primary)]">{t.ctaTitle}</h2>
                <p className="mx-auto mt-4 max-w-xl text-[var(--text-secondary)]">{t.ctaBody}</p>
                <Link
                    href={`/${locale}/about#contacto`}
                    {...trackAttrs("contact_click", "projects")}
                    className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-6 py-3 text-sm font-semibold text-[var(--text-on-brand)] transition-colors hover:bg-[var(--brand-dark)]"
                >
                    {t.ctaButton}
                    <ArrowRight className="h-4 w-4" />
                </Link>
            </section>
        </div>
    );
}
