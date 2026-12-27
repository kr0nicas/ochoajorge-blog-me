import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { BlueskyIcon, GitHubIcon, LinkedInIcon, XIcon } from "@/components/icons/BrandIcons";
import type { Locale } from "@/lib/dictionary";
import { trackAttrs } from "@/lib/analytics-events";
import { GUIDE } from "@/lib/flagship-guide";
import { siteConfig } from "@/lib/utils";

interface HeroProps {
    dict: {
        role: string;
        headline: string;
        headlineAccent: string;
        subtitle: string;
        availability: string;
        contactCta: string;
        guideCta: string;
    };
    lang: Locale;
}

const SOCIALS = [
    { href: siteConfig.author.github, label: "GitHub", Icon: GitHubIcon },
    { href: siteConfig.author.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
    { href: `https://x.com/${siteConfig.author.twitter.replace("@", "")}`, label: "X", Icon: XIcon },
    { href: siteConfig.author.bluesky, label: "Bluesky", Icon: BlueskyIcon },
];

const SOCIAL_LINK_CLASSES =
    "flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-xs font-bold text-[var(--text-secondary)] transition-all duration-300 hover:border-[var(--brand-light)] hover:text-[var(--text-primary)]";

export function Hero({ dict, lang }: HeroProps) {
    return (
        <section className="relative overflow-hidden bg-[var(--bg-base)]">
            <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
                {/* Prompt */}
                <p
                    className="font-mono text-sm text-[var(--brand)]"
                    aria-hidden="true"
                >
                    $ whoami
                </p>

                {/* Identity and headline: static, because the headline is the page's
                    LCP element and an entrance animation delays its paint */}
                <div className="mt-4 flex items-center gap-4">
                    <Image
                        src={siteConfig.author.photo}
                        alt="Jorge Ochoa"
                        width={96}
                        height={96}
                        priority
                        className="h-16 w-16 shrink-0 rounded-full border-2 border-[var(--brand)] object-cover sm:h-20 sm:w-20"
                    />
                    <div>
                        <p className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                            Jorge Ochoa
                        </p>
                        <p className="mt-1 font-mono text-xs text-[var(--text-muted)] sm:text-sm">{dict.role}</p>
                    </div>
                </div>
                <h1 className="mt-8 max-w-4xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-[var(--text-primary)] sm:text-6xl">
                    {dict.headline} <span className="whitespace-nowrap text-[var(--brand)]">{dict.headlineAccent}</span>.
                </h1>

                <div className="hero-stagger">
                    <p className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                        {dict.subtitle}
                    </p>

                    <div className="mt-8 flex flex-wrap gap-3">
                        <Link
                            href={`/${lang}/about#contacto`}
                            id="homepage-contact"
                            {...trackAttrs("contact_click", "home")}
                            className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-6 py-3 text-sm font-semibold text-[var(--text-on-brand)] transition-colors hover:bg-[var(--brand-dark)]"
                        >
                            {dict.contactCta}
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                        {/* The guide exists only in Spanish */}
                        <Link
                            href={`/es/${GUIDE.slug}`}
                            hrefLang="es"
                            id="homepage-guide"
                            {...trackAttrs("guide_open", "home")}
                            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] px-6 py-3 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--brand)]"
                        >
                            <BookOpen className="h-4 w-4" />
                            {dict.guideCta}
                        </Link>
                    </div>

                    <p className="mt-4 max-w-2xl text-sm text-[var(--text-muted)]">{dict.availability}</p>

                    {/* Socials */}
                    <div
                        className="mt-8 flex flex-wrap items-center gap-3"
                    >
                        {SOCIALS.map(({ href, label, Icon }) => (
                            <a
                                key={label}
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={SOCIAL_LINK_CLASSES}
                                {...(label === "LinkedIn" ? trackAttrs("linkedin_click", "home") : {})}
                            >
                                <Icon className="h-4 w-4" />
                                {label}
                            </a>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
