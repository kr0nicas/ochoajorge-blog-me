import Image from "next/image";
import { BlueskyIcon, GitHubIcon, LinkedInIcon, XIcon } from "@/components/icons/BrandIcons";
import { siteConfig } from "@/lib/utils";

interface HeroProps {
    dict: {
        title: string;
        subtitle: string;
    };
}

const SOCIALS = [
    { href: siteConfig.author.github, label: "GitHub", Icon: GitHubIcon },
    { href: siteConfig.author.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
    { href: `https://x.com/${siteConfig.author.twitter.replace("@", "")}`, label: "X", Icon: XIcon },
    { href: siteConfig.author.bluesky, label: "Bluesky", Icon: BlueskyIcon },
];

const SOCIAL_LINK_CLASSES =
    "flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-xs font-bold text-[var(--text-secondary)] transition-all duration-300 hover:border-[var(--brand-light)] hover:text-[var(--text-primary)]";

export function Hero({ dict }: HeroProps) {
    return (
        <section className="relative overflow-hidden bg-[var(--bg-base)]">
            <div className="hero-stagger mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
                {/* Prompt */}
                <p
                    className="font-mono text-sm text-[var(--brand)]"
                    aria-hidden="true"
                >
                    $ whoami
                </p>

                {/* Headline */}
                <div className="mt-4 flex items-center gap-4 sm:gap-6">
                    <Image
                        src={siteConfig.author.photo}
                        alt="Jorge Ochoa"
                        width={96}
                        height={96}
                        priority
                        className="h-16 w-16 shrink-0 rounded-full border-2 border-[var(--brand)] object-cover sm:h-24 sm:w-24"
                    />
                    <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-[var(--text-primary)] sm:text-6xl lg:text-7xl">
                        Jorge Ochoa
                        <span className="text-[var(--brand)]">.</span>
                    </h1>
                </div>

                {/* Role line */}
                <p
                    className="mt-3 font-mono text-sm text-[var(--text-muted)]"
                >
                    {dict.title}
                </p>

                {/* Subtitle */}
                <p
                    className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg"
                >
                    {dict.subtitle}
                </p>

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
                        >
                            <Icon className="h-4 w-4" />
                            {label}
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
}
