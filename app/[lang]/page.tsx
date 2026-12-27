import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import {
  getAllPosts,
  getAllSeries,
  getPostsBySeries,
} from "@/lib/posts";
import { PostCard } from "@/components/blog/PostCard";
import { Hero } from "@/components/layout/Hero";
import { AnimatedSection } from "@/components/shared/AnimatedSection";
import { NewsletterForm } from "@/components/shared/NewsletterForm";
import { localizedAlternates, siteConfig } from "@/lib/utils";
import { getDictionary, Locale } from "@/lib/dictionary";
import { BUILDS } from "@/lib/builds";
import { TopicHighlights } from "@/components/blog/TopicHighlights";
import { getReactionCounts } from "@/lib/reactions";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: siteConfig.title,
    description: siteConfig.description,
    alternates: localizedAlternates(lang, { es: "", en: "" }),
  };
}

export const revalidate = 60;

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = (lang === "es" ? "es" : "en") as Locale;
  const dict = getDictionary(locale);
  const builds = BUILDS[locale];
  const featuredCase = builds.cases[0];
  const allPosts = getAllPosts(locale).filter((post) => !post.draft);
  const recentPosts = allPosts.slice(0, 6);
  const reactionCounts = await getReactionCounts(
    locale,
    recentPosts.map((post) => post.slug)
  );
  const tagCounts = allPosts.reduce<Record<string, number>>((acc, post) => {
    post.tags.forEach((tag) => {
      const normalized = tag.toLowerCase();
      acc[normalized] = (acc[normalized] ?? 0) + 1;
    });
    return acc;
  }, {});
  const topTags = Object.entries(tagCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
  const seriesStats = getAllSeries(locale)
    .map((name) => ({
      name,
      count: getPostsBySeries(name, lang).length,
    }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);
  const isSpanish = locale === "es";

  return (
    <>
      {/* ── Hero `$ whoami` ─────────────────────────────────────── */}
      <Hero dict={dict.hero} lang={locale} />

      {/* ── Featured case — the author's own work ───────────────── */}
      <section aria-labelledby="featured-case" className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <p className="mb-4 font-mono text-xs uppercase tracking-widest text-[var(--brand)]">
          {isSpanish ? "// lo que construyo" : "// what I build"}
        </p>
        <article className="grid gap-8 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-6 transition-all duration-300 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)] lg:grid-cols-[3fr_2fr] lg:gap-12 lg:p-8">
          <div>
            <h2
              id="featured-case"
              className="font-display text-2xl font-bold leading-tight tracking-tight text-[var(--text-primary)] sm:text-3xl"
            >
              {featuredCase.title}
            </h2>
            <p className="mt-4 leading-relaxed text-[var(--text-secondary)]">{featuredCase.problem}</p>
            <p className="mt-3 leading-relaxed text-[var(--text-secondary)]">{builds.homeFeature.summary}</p>
            <Link
              href={`/${locale}/projects#cases-title`}
              id="homepage-featured-case"
              className="group mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--brand-light)] transition-opacity hover:opacity-80"
            >
              {builds.homeFeature.cta}
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
          <dl className="flex flex-col justify-center gap-5 border-t border-[var(--border)] pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            {builds.homeFeature.stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse">
                <dt className="mt-1 text-sm leading-snug text-[var(--text-muted)]">{stat.label}</dt>
                <dd className="font-display text-3xl font-bold tabular-nums text-[var(--text-primary)]">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </article>
      </section>

      {/* ── Topic Highlights ────────────────────────────────────── */}
      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <TopicHighlights lang={locale} tags={topTags} series={seriesStats} />
      </section>

      {/* ── Recent posts ────────────────────────────────────────── */}
      {recentPosts.length > 0 && (
        <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          <AnimatedSection>
            <div className="mb-6 flex items-end justify-between">
              <div>
                <p className="mb-1 font-mono text-xs uppercase tracking-widest text-[var(--brand)]">
                  {isSpanish ? "// recientes" : "// recent"}
                </p>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                  {isSpanish ? "Últimos artículos" : "Latest articles"}
                </h2>
              </div>
              <Link
                href={`/${lang}/blog`}
                id="homepage-view-all-posts"
                className="group hidden items-center gap-1.5 text-sm font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--brand-light)] sm:flex"
              >
                {isSpanish ? "Ver todos" : "View all"}
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </AnimatedSection>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recentPosts.map((post, i) => (
              <AnimatedSection key={post.slug} delay={i * 0.06}>
                <PostCard post={post} lang={lang} reactions={reactionCounts[post.slug]} />
              </AnimatedSection>
            ))}
          </div>

          <AnimatedSection delay={0.3} className="mt-6 sm:hidden">
            <Link
              href={`/${lang}/blog`}
              className="flex items-center gap-1.5 text-sm font-medium text-[var(--brand-light)]"
            >
              {isSpanish ? "Ver todos los artículos" : "View all articles"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </AnimatedSection>
        </section>
      )}

      {/* ── Newsletter ──────────────────────────────────────────── */}
      <section className="mx-auto max-w-5xl px-4 pb-12 sm:px-6 lg:px-8">
        <AnimatedSection delay={0.2}>
          <NewsletterForm lang={lang} variant="full" />
        </AnimatedSection>
      </section>

      {/* ── About teaser (sin stats) ────────────────────────────── */}
      <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 lg:px-8">
        <AnimatedSection>
          <div className="group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-6 transition-all duration-500 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)] lg:p-8">
            <p className="mb-2 font-mono text-xs uppercase tracking-widest text-[var(--brand)]">
              {isSpanish ? "// sobre mí" : "// about"}
            </p>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Jorge Ochoa
            </h2>
            <div className="mt-4 max-w-3xl leading-relaxed text-[var(--text-secondary)]">
              {isSpanish ? (
                <p>
                  Arquitecto de tecnología en San Salvador, con certificación <strong>Google Cloud Professional Cloud Architect</strong>.
                  Llevo casi una década diseñando la migración de plataformas corporativas a la nube con Kubernetes y{" "}
                  <strong>Clean Architecture</strong>, y hoy mi foco son los agentes de IA en producción.
                </p>
              ) : (
                <p>
                  Technology architect based in San Salvador, certified as a <strong>Google Cloud Professional Cloud Architect</strong>.
                  I&apos;ve spent almost a decade designing cloud migrations of enterprise platforms with Kubernetes and{" "}
                  <strong>Clean Architecture</strong>, and my focus today is AI agents in production.
                </p>
              )}
            </div>
            <Link
              href={`/${lang}/about`}
              id="homepage-about-link"
              className="group/link mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--brand-light)] transition-opacity hover:opacity-80"
            >
              {isSpanish ? "Más sobre mí" : "More about me"}
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-0.5" />
            </Link>
          </div>
        </AnimatedSection>
      </section>
    </>
  );
}
