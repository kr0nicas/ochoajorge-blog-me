import Link from "next/link";
import type { PillarId } from "@/lib/pillars";
import { START_HERE } from "@/lib/start-here";
import { getPostBySlug } from "@/lib/posts";

interface StartHereProps {
    lang: "es" | "en";
    pillarId: PillarId;
    /** Heading level: h2 on a pillar landing, h3 inside the start-here hub */
    headingLevel?: 2 | 3;
    title?: string;
}

/** Curated reading path for newcomers ("Si vienes de cero, empieza aquí"). Server component. */
export function StartHere({ lang, pillarId, headingLevel = 2, title }: StartHereProps) {
    const isSpanish = lang === "es";
    const steps = (START_HERE[lang][pillarId] ?? [])
        .map((step) => ({ step, post: getPostBySlug(step.slug, lang) }))
        .filter((item): item is { step: typeof item.step; post: NonNullable<typeof item.post> } => !!item.post && !item.post.draft);

    if (steps.length < 2) return null;

    const Heading = headingLevel === 2 ? "h2" : "h3";
    const headingId = `start-here-${pillarId}`;
    const total = steps.reduce((sum, { post }) => sum + (post.readingTime ?? 0), 0);

    return (
        <section
            id={title ? undefined : isSpanish ? "empieza-aqui" : "start-here"}
            aria-labelledby={headingId}
            className="card mt-10 p-6"
        >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <Heading id={headingId} className="font-display text-xl font-bold text-[var(--text-primary)]">
                    {title ?? (isSpanish ? "Si vienes de cero, empieza aquí" : "New here? Start with these")}
                </Heading>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                    {steps.length} {isSpanish ? "artículos" : "articles"} · {total} min
                </span>
            </div>
            <ol className="mt-5 space-y-4">
                {steps.map(({ step, post }, index) => (
                    <li key={step.slug} className="flex gap-4">
                        <span
                            aria-hidden="true"
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border)] font-mono text-xs text-[var(--brand)]"
                        >
                            {index + 1}
                        </span>
                        <div className="min-w-0">
                            <Link
                                href={`/${lang}/blog/${post.slug}`}
                                className="font-medium text-[var(--text-primary)] no-underline transition-colors hover:text-[var(--brand)]"
                            >
                                {post.title}
                            </Link>
                            <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                                {step.why}{" "}
                                <span className="font-mono text-xs text-[var(--text-muted)]">
                                    · {post.readingTime} min
                                </span>
                            </p>
                        </div>
                    </li>
                ))}
            </ol>
        </section>
    );
}
