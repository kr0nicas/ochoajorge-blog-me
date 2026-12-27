import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Download } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { NewsletterForm } from "@/components/shared/NewsletterForm";
import { PrintButton } from "@/components/shared/PrintButton";
import { trackAttrs } from "@/lib/analytics-events";
import { GUIDE } from "@/lib/flagship-guide";
import { getPostBySlug } from "@/lib/posts";
import { siteConfig } from "@/lib/utils";

const PAGE_URL = `${siteConfig.url}/es/${GUIDE.slug}`;

export const metadata: Metadata = {
    title: GUIDE.title,
    description: GUIDE.description,
    alternates: { canonical: PAGE_URL },
    openGraph: {
        title: GUIDE.title,
        description: GUIDE.description,
        url: PAGE_URL,
        type: "article",
        locale: "es",
    },
};

export function generateStaticParams() {
    return [{ lang: "es" }];
}

export default async function FlagshipGuidePage({ params }: { params: Promise<{ lang: string }> }) {
    const { lang } = await params;
    if (lang !== "es") redirect(`/es/${GUIDE.slug}`);

    const sections = GUIDE.sections.map((section) => ({
        ...section,
        posts: section.reads
            .map((slug) => getPostBySlug(slug, "es"))
            .filter((post): post is NonNullable<typeof post> => post !== null),
    }));

    const schema = {
        "@context": "https://schema.org",
        "@type": "TechArticle",
        headline: GUIDE.title,
        description: GUIDE.description,
        url: PAGE_URL,
        inLanguage: "es",
        dateModified: GUIDE.updated,
        author: { "@type": "Person", name: siteConfig.author.name, url: `${siteConfig.url}/es/about` },
        hasPart: sections.map((section) => ({
            "@type": "WebPageElement",
            name: section.title,
            url: `${PAGE_URL}#${section.id}`,
        })),
    };

    return (
        <article className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
            <JsonLd schema={schema} />

            <header>
                <p className="text-xs font-bold uppercase tracking-widest text-[var(--brand-light)]">
                    Guía gratuita · Actualizada {GUIDE.updated}
                </p>
                <h1 className="mt-4 font-display text-4xl font-extrabold text-[var(--text-primary)] sm:text-5xl">
                    {GUIDE.title}
                </h1>
                {GUIDE.intro.map((paragraph) => (
                    <p key={paragraph.slice(0, 24)} className="mt-6 text-lg leading-relaxed text-[var(--text-secondary)]">
                        {paragraph}
                    </p>
                ))}
                <div className="mt-8 flex flex-wrap gap-3 print:hidden">
                    <a
                        href={`/es/${GUIDE.slug}/checklist.md`}
                        download
                        {...trackAttrs("guide_download", "checklist_md")}
                        className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-5 py-2.5 text-sm font-semibold text-[var(--text-on-brand)] transition-colors hover:bg-[var(--brand-dark)]"
                    >
                        <Download className="h-4 w-4" />
                        Descargar checklist (.md)
                    </a>
                    <PrintButton label="Guardar como PDF" />
                </div>
            </header>

            <nav aria-label="Contenido de la guía" className="card mt-12 p-6 print:hidden">
                <p className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">Las 10 áreas</p>
                <ol className="mt-4 grid gap-2 sm:grid-cols-2">
                    {sections.map((section) => (
                        <li key={section.id}>
                            <a href={`#${section.id}`} className="text-sm text-[var(--text-secondary)] hover:text-[var(--brand)]">
                                {section.title}
                            </a>
                        </li>
                    ))}
                </ol>
            </nav>

            {sections.map((section) => (
                <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className="mt-16 scroll-mt-24 break-inside-avoid">
                    <h2 id={`${section.id}-title`} className="font-display text-2xl font-bold text-[var(--text-primary)]">
                        {section.title}
                    </h2>
                    <p className="mt-3 leading-relaxed text-[var(--text-secondary)]">{section.why}</p>
                    <ul className="mt-5 space-y-3">
                        {section.checks.map((check) => (
                            <li key={check} className="flex items-start gap-3 text-[var(--text-primary)]">
                                <span
                                    aria-hidden="true"
                                    className="mt-1 h-4 w-4 shrink-0 rounded border-2 border-[var(--brand)]"
                                />
                                {check}
                            </li>
                        ))}
                    </ul>
                    {section.posts.length > 0 && (
                        <div className="mt-5 rounded-xl bg-[var(--bg-elevated)] p-4">
                            <p className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">Para profundizar</p>
                            <ul className="mt-2 space-y-1">
                                {section.posts.map((post) => (
                                    <li key={post.slug}>
                                        <Link
                                            href={`/es/blog/${post.slug}`}
                                            className="group inline-flex items-start gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--brand)]"
                                        >
                                            <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                                            {post.title}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </section>
            ))}

            <section aria-label="Recibir actualizaciones" className="mt-20 print:hidden">
                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">Recibe la próxima versión</h2>
                <p className="mt-2 text-[var(--text-secondary)]">
                    La guía crece con cada entrega de la serie. Deja tu email si quieres la versión ampliada y los posts nuevos; es
                    opcional, la guía completa ya está arriba.
                </p>
                <div className="mt-6">
                    <NewsletterForm lang="es" variant="compact" idSuffix="guide" />
                </div>
            </section>

            <footer className="mt-16 border-t border-[var(--border)] pt-8 text-sm text-[var(--text-muted)]">
                Escrita por{" "}
                <Link href="/es/about" className="text-[var(--brand-light)] hover:underline">
                    Jorge Ochoa
                </Link>
                , arquitecto de software. ¿Tu equipo está llevando agentes a producción?{" "}
                <Link href="/es/about#contacto" className="text-[var(--brand-light)] hover:underline" {...trackAttrs("contact_click", "guide")}>
                    Hablemos
                </Link>
                .
            </footer>
        </article>
    );
}
