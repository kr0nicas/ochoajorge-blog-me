import Link from "next/link";
import { Rss } from "lucide-react";
import { BlueskyIcon, GitHubIcon, LinkedInIcon, XIcon } from "@/components/icons/BrandIcons";
import { trackAttrs } from "@/lib/analytics-events";
import { siteConfig } from "@/lib/utils";
import { getDictionary, Locale } from "@/lib/dictionary";
import { NewsletterForm } from "@/components/shared/NewsletterForm";

interface FooterProps {
    lang: string;
}

export function Footer({ lang }: FooterProps) {
    const dict = getDictionary(lang as Locale);

    const socialLinks = [
        {
            href: siteConfig.author.github,
            label: "GitHub",
            icon: GitHubIcon,
        },
        {
            href: siteConfig.author.linkedin,
            label: "LinkedIn",
            icon: LinkedInIcon,
        },
        {
            href: `https://x.com/${siteConfig.author.twitter.replace("@", "")}`,
            label: "X",
            icon: XIcon,
        },
        {
            href: siteConfig.author.bluesky,
            label: "Bluesky",
            icon: BlueskyIcon,
        },
        {
            href: `/${lang}/feed.xml`,
            label: "RSS Feed",
            icon: Rss,
        },
    ];

    const footerLinks = [
        { href: `/${lang}/blog`, label: dict.nav.blog },
        { href: `/${lang}/projects`, label: dict.nav.projects },
        { href: `/${lang}/uses`, label: dict.nav.uses },
        { href: `/${lang}/about`, label: dict.nav.about },
    ];

    return (
        <footer className="border-t border-[var(--border)] bg-[var(--bg-base)]">
            <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
                <div className="mb-8 flex flex-col gap-4 border-b border-[var(--border)] pb-8 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="font-mono text-xs text-[var(--brand)]">
                            {"// newsletter"}
                        </p>
                        <p className="mt-1 text-sm text-[var(--text-secondary)]">
                            {lang === "es"
                                ? "Nuevos artículos en tu inbox. Sin spam."
                                : "New articles in your inbox. No spam."}
                        </p>
                    </div>
                    <div className="w-full sm:max-w-sm">
                        <NewsletterForm lang={lang} variant="compact" />
                    </div>
                </div>

                <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
                    {/* Brand */}
                    <div className="text-center sm:text-left">
                        <p className="font-display font-semibold text-[var(--text-primary)]">
                            Jorge Ochoa
                        </p>
                        <p className="mt-1 text-xs text-[var(--text-muted)]">
                            {lang === "es" ? "Arquitecto de Software · Python · Next.js · IA" : "Software Architect · Python · Next.js · AI"}
                        </p>
                    </div>

                    {/* Nav Links */}
                    <nav className="flex items-center gap-4">
                        {footerLinks.map(({ href, label }) => (
                            <Link
                                key={href}
                                href={href}
                                className="text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                            >
                                {label}
                            </Link>
                        ))}
                    </nav>

                    {/* Social Links */}
                    <div className="flex items-center gap-3">
                        {socialLinks.map(({ href, label, icon: Icon }) => (
                            <a
                                key={label}
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={label}
                                {...(label === "LinkedIn" ? trackAttrs("linkedin_click", "footer") : {})}
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-muted)] transition-all duration-200 hover:border-[var(--border-brand)] hover:text-[var(--brand-light)] hover:shadow-[var(--shadow-brand-sm)]"
                            >
                                <Icon className="h-4 w-4" />
                            </a>
                        ))}
                    </div>
                </div>

                <div className="mt-8 border-t border-[var(--border)] pt-6 text-center">
                    <p className="text-xs text-[var(--text-muted)]">
                        © {new Date().getFullYear()} Jorge Ochoa. {dict.footer.built_with}{" "}
                        <a
                            href="https://nextjs.org"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[var(--brand-light)] underline underline-offset-2 hover:no-underline"
                        >
                            Next.js
                        </a>{" "}
                        and{" "}
                        <a
                            href="https://tailwindcss.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[var(--brand-light)] underline underline-offset-2 hover:no-underline"
                        >
                            Tailwind CSS
                        </a>
                        .
                    </p>
                </div>
            </div>
        </footer>
    );
}
