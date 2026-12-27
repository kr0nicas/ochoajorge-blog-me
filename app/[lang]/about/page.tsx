import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
    ArrowRight,
    Briefcase,
    GraduationCap,
    Mail,
    MapPin,
} from "lucide-react";
import { GitHubIcon, LinkedInIcon, XIcon } from "@/components/icons/BrandIcons";
import { JsonLd } from "@/components/seo/JsonLd";
import { trackAttrs } from "@/lib/analytics-events";
import { getPostBySlug } from "@/lib/posts";
import { PILLARS } from "@/lib/pillars";
import { localizedAlternates, siteConfig, slugify } from "@/lib/utils";

type Locale = "es" | "en";

const CONTACT_EMAIL = "ochoa.j@gmail.com";

const copy = {
    es: {
        metaTitle: "Sobre mí y cómo trabajar conmigo | Jorge Ochoa",
        metaDescription:
            "Arquitecto de tecnología con más de 14 años en software: cloud, Kubernetes, arquitectura limpia y agentes de IA en producción. Abierto a conversaciones.",
        headline: "Arquitecto de software para",
        headlineAccent: "sistemas que llegan a producción",
        intro:
            "Soy Jorge, arquitecto de tecnología en San Salvador. Llevo más de 14 años construyendo software y casi una década diseñando la migración de plataformas corporativas a la nube en una corporación multinacional de datos y analítica. Hoy mi foco son los agentes de IA: cómo se diseñan, se operan y se gobiernan cuando dejan de ser un demo.",
        openTitle: "Abierto a conversaciones",
        openBody:
            "Tengo un rol a tiempo completo y escucho propuestas para posiciones de arquitectura de software, plataforma o IA aplicada, remotas o híbridas. Si tu equipo está llevando agentes a producción o modernizando su stack, escríbeme con el contexto del rol.",
        emailCta: "Escríbeme",
        linkedinCta: "Ver perfil en LinkedIn",
        areasTitle: "Dónde aporto más",
        writeTitle: "Sobre qué escribo",
        writeIntro: "Cuatro temas, todos con la misma pregunta de fondo: qué hace falta para que funcione en producción.",
        startTitle: "Por dónde empezar",
        startIntro: "Si tienes 20 minutos, estas lecturas muestran cómo pienso.",
        guideTitle: "Guía: operar agentes de IA en producción",
        guideBody: "Un checklist de 10 áreas armado a partir de la serie de 28+ partes. Gratis y sin registro.",
        seriesTitle: "Series",
        journeyTitle: "Trayectoria",
        experienceTitle: "Experiencia",
        educationTitle: "Educación",
        stackTitle: "Stack",
        certsTitle: "Certificaciones",
        connectTitle: "Conectar",
        personal: "Fuera del teclado: esposo, papá de dos, y curioso por oficio.",
    },
    en: {
        metaTitle: "About and working with me | Jorge Ochoa",
        metaDescription:
            "Technology architect with 14+ years in software: cloud, Kubernetes, clean architecture, and AI agents in production. Open to conversations.",
        headline: "Software architect for",
        headlineAccent: "systems that make it to production",
        intro:
            "I'm Jorge, a technology architect based in San Salvador. I've been building software for 14+ years and spent almost a decade designing cloud migrations of enterprise platforms at a multinational data and analytics corporation. My focus today is AI agents: how to design, run, and govern them once they stop being a demo.",
        openTitle: "Open to conversations",
        openBody:
            "I have a full-time role and I'm open to hearing about software architecture, platform, or applied AI positions, remote or hybrid. If your team is taking agents to production or modernizing its stack, send me the context of the role.",
        emailCta: "Email me",
        linkedinCta: "View LinkedIn profile",
        areasTitle: "Where I add the most value",
        writeTitle: "What I write about",
        writeIntro: "Four topics, all asking the same question: what does it take to work in production.",
        startTitle: "Where to start",
        startIntro: "If you have 20 minutes, these reads show how I think.",
        guideTitle: "Guide: running AI agents in production (Spanish)",
        guideBody: "A 10-area checklist distilled from my 28+ part series. Free, no sign-up.",
        seriesTitle: "Series",
        journeyTitle: "Background",
        experienceTitle: "Experience",
        educationTitle: "Education",
        stackTitle: "Stack",
        certsTitle: "Certifications",
        connectTitle: "Connect",
        personal: "Away from the keyboard: husband, father of two, and curious by trade.",
    },
} as const;

const areas: Record<Locale, { title: string; body: string }[]> = {
    es: [
        {
            title: "Agentes de IA en producción",
            body: "Orquestación multi-agente, MCP como contrato, evals, observabilidad con OpenTelemetry y control de costo por tarea.",
        },
        {
            title: "Arquitectura cloud y migración",
            body: "Llevar plataformas corporativas a Google Cloud con Kubernetes, sin detener el negocio y con un plan de salida para cada decisión.",
        },
        {
            title: "Arquitectura limpia a escala",
            body: "Hexagonal, Clean Architecture y DDD aplicados con criterio: dónde ayudan, dónde estorban y cómo encajan los agentes.",
        },
        {
            title: "Seguridad y gobernanza",
            body: "Defensa en capas, aislamiento multi-tenant y límites claros para lo que un agente puede hacer sin un humano.",
        },
        {
            title: "Plataformas de desarrollo",
            body: "DevOps, CI/CD, entornos reproducibles y disciplina para equipos que programan con asistentes de IA a diario.",
        },
        {
            title: "Liderazgo técnico",
            body: "Decisiones de arquitectura documentadas, mentoría y traducción entre lo técnico y lo que el negocio necesita.",
        },
    ],
    en: [
        {
            title: "AI agents in production",
            body: "Multi-agent orchestration, MCP as a contract, evals, OpenTelemetry observability, and cost control per task.",
        },
        {
            title: "Cloud architecture and migration",
            body: "Moving enterprise platforms to Google Cloud on Kubernetes without stopping the business, with an exit plan for every decision.",
        },
        {
            title: "Clean architecture at scale",
            body: "Hexagonal, Clean Architecture, and DDD applied with judgment: where they help, where they get in the way, and how agents fit.",
        },
        {
            title: "Security and governance",
            body: "Defense in depth, multi-tenant isolation, and clear limits on what an agent may do without a human.",
        },
        {
            title: "Developer platforms",
            body: "DevOps, CI/CD, reproducible environments, and discipline for teams coding with AI assistants every day.",
        },
        {
            title: "Technical leadership",
            body: "Documented architecture decisions, mentoring, and translating between engineering and what the business needs.",
        },
    ],
};

const featuredSlugs: Record<Locale, string[]> = {
    es: [
        "construyendo-con-ia-parte-1-caja-negra-black-box-problem",
        "agentes-tolerantes-a-fallas-7-patrones-de-sistemas-distribuidos-que-ningun-prompt-reemplaza",
        "orchestrator-worker-multi-agente-produccion",
        "observabilidad-sistemas-ia-trazas-opentelemetry",
        "mcp-como-contrato-entre-agentes",
    ],
    en: [
        "building-with-ai-lo-que-nadie-te-dice-part-1-black-box-problem",
        "building-with-ai-lo-que-nadie-te-dice-part-3-incident",
        "vibe-coding-production-reality",
        "building-secure-software-with-llms-august-2026-frontier",
    ],
};

const seriesNames: Record<Locale, string[]> = {
    es: [
        "Construyendo con IA: Lo que nadie te dice",
        "Arquitectura de Software Avanzada",
        "Dotfiles como software de producción",
    ],
    en: ["Building with AI: What No One Tells You"],
};

const experience: Record<Locale, { title: string; company: string; period: string; description: string }[]> = {
    es: [
        {
            title: "Specialist Technology Architect, LATAM",
            company: "Corporación multinacional de datos y analítica",
            period: "2017 — Presente",
            description:
                "Diseño la migración de soluciones corporativas a Google Cloud a escala regional: Kubernetes, Docker, arquitectura hexagonal y Clean Architecture, y estándares técnicos para varios equipos.",
        },
        {
            title: "Programador Analista Senior",
            company: "Corporación multinacional de datos y analítica",
            period: "2016 — 2018",
            description:
                "Desarrollo Java en plataformas de procesamiento de datos de alta disponibilidad, integración con sistemas heredados y optimización de pipelines.",
        },
        {
            title: "IT Analyst",
            company: "Creativa Consultores S.A.",
            period: "2014 — 2016",
            description:
                "Análisis y desarrollo de sistemas para clientes del sector financiero. Java con Spring, Hibernate, PostgreSQL y APIs REST.",
        },
        {
            title: "Programador Analista",
            company: "Grupo GD",
            period: "2012 — 2014",
            description:
                "Aplicaciones a la medida para clientes con Spring, Hibernate, PostgreSQL, Spring MVC y APIs RESTful.",
        },
    ],
    en: [
        {
            title: "Specialist Technology Architect, LATAM",
            company: "Multinational data and analytics corporation",
            period: "2017 — Present",
            description:
                "Designing the migration of enterprise solutions to Google Cloud at regional scale: Kubernetes, Docker, hexagonal and Clean Architecture, and technical standards across several teams.",
        },
        {
            title: "Senior Programmer Analyst",
            company: "Multinational data and analytics corporation",
            period: "2016 — 2018",
            description:
                "Java development on high-availability data processing platforms, legacy system integration, and pipeline optimization.",
        },
        {
            title: "IT Analyst",
            company: "Creativa Consultores S.A.",
            period: "2014 — 2016",
            description:
                "Systems analysis and development for financial-sector clients. Java with Spring, Hibernate, PostgreSQL, and REST APIs.",
        },
        {
            title: "Programmer Analyst",
            company: "Grupo GD",
            period: "2012 — 2014",
            description: "Custom applications for clients with Spring, Hibernate, PostgreSQL, Spring MVC, and RESTful APIs.",
        },
    ],
};

const education: Record<Locale, { degree: string; school: string; period: string }[]> = {
    es: [
        { degree: "Ingeniería en Sistemas Informáticos", school: "Universidad Francisco Gavidia", period: "2008 — 2021" },
        { degree: "Técnico Programador Analista Java", school: "ITCA-FEPADE", period: "2007 — 2008" },
    ],
    en: [
        { degree: "Engineer's Degree, Computer Science", school: "Universidad Francisco Gavidia", period: "2008 — 2021" },
        { degree: "Java Programmer Analyst Technician", school: "ITCA-FEPADE", period: "2007 — 2008" },
    ],
};

const certifications = [
    "Google Cloud Professional Cloud Architect",
    "Google Cloud Associate Cloud Engineer",
    "Advanced Golang Concepts",
    "Digital Transformation with Google Cloud",
    "Scrum Master Certified (SMC)",
    "Essential Google Cloud Infrastructure: Foundation",
];

const stack = [
    "Go",
    "Python",
    "Java",
    "TypeScript",
    "Kubernetes",
    "Docker",
    "Google Cloud",
    "PostgreSQL",
    "pgvector",
    "OpenTelemetry",
    "MCP",
    "FastAPI",
    "Next.js",
];

function toLocale(lang: string): Locale {
    return lang === "en" ? "en" : "es";
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
    const { lang } = await params;
    const t = copy[toLocale(lang)];
    return {
        metadataBase: new URL(siteConfig.url),
        title: t.metaTitle,
        description: t.metaDescription,
        alternates: localizedAlternates(lang, { es: "/about", en: "/about" }),
        openGraph: {
            title: t.metaTitle,
            description: t.metaDescription,
            type: "profile",
        },
    };
}

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
    const { lang } = await params;
    const locale = toLocale(lang);
    const t = copy[locale];
    const featured = featuredSlugs[locale]
        .map((slug) => getPostBySlug(slug, locale))
        .filter((post): post is NonNullable<typeof post> => post !== null);

    const profileSchema = {
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        url: `${siteConfig.url}/${locale}/about`,
        inLanguage: locale,
        mainEntity: {
            "@type": "Person",
            name: siteConfig.author.name,
            url: siteConfig.url,
            jobTitle: "Specialist Technology Architect",
            address: { "@type": "PostalAddress", addressLocality: "San Salvador", addressCountry: "SV" },
            knowsAbout: [
                "AI Agents",
                "Multi-Agent Systems",
                "Model Context Protocol",
                "Google Cloud Platform",
                "Kubernetes",
                "Clean Architecture",
                "Hexagonal Architecture",
                "Go",
                "Python",
                "DevOps",
            ],
            hasCredential: certifications.map((name) => ({ "@type": "EducationalOccupationalCredential", name })),
            sameAs: [siteConfig.author.github, siteConfig.author.linkedin],
        },
    };

    const linkCard =
        "flex items-center gap-3 rounded-xl border border-[var(--border)] p-3 text-sm text-[var(--text-secondary)] transition-all hover:border-[var(--brand)] hover:text-[var(--text-primary)]";

    return (
        <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
            <JsonLd schema={profileSchema} />

            {/* ── Headline ────────────────────────────────────────── */}
            <header className="mb-16">
                <h1 className="font-display text-4xl font-extrabold text-[var(--text-primary)] sm:text-5xl lg:text-6xl">
                    {t.headline} <span className="text-[var(--brand)]">{t.headlineAccent}</span>.
                </h1>
                <p className="mt-8 max-w-3xl text-lg leading-relaxed text-[var(--text-secondary)]">{t.intro}</p>
                <div className="mt-6 flex items-center gap-2 text-sm text-[var(--text-muted)]">
                    <MapPin className="h-4 w-4 text-[var(--brand-light)]" />
                    San Salvador, SV · UTC−6
                </div>
            </header>

            {/* ── Open to conversations ───────────────────────────── */}
            <section id="contacto" aria-labelledby="open-title" className="card mb-20 scroll-mt-24 p-8">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[var(--brand-light)]">
                    <span className="h-2 w-2 rounded-full bg-[var(--brand)]" aria-hidden="true" />
                    {t.openTitle}
                </p>
                <p id="open-title" className="mt-4 max-w-3xl leading-relaxed text-[var(--text-secondary)]">
                    {t.openBody}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                    <a
                        href={`mailto:${CONTACT_EMAIL}`}
                        {...trackAttrs("email_click", "about_contact")}
                        className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-5 py-2.5 text-sm font-semibold text-[var(--text-on-brand)] transition-colors hover:bg-[var(--brand-dark)]"
                    >
                        <Mail className="h-4 w-4" />
                        {t.emailCta}
                    </a>
                    <a
                        href={siteConfig.author.linkedin}
                        {...trackAttrs("linkedin_click", "about_contact")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--brand)]"
                    >
                        <LinkedInIcon className="h-4 w-4" />
                        {t.linkedinCta}
                    </a>
                </div>
            </section>

            <div className="grid gap-16 lg:grid-cols-12 lg:gap-24">
                <div className="lg:col-span-7">
                    {/* ── Areas ───────────────────────────────────── */}
                    <section aria-labelledby="areas-title">
                        <h2 id="areas-title" className="mb-6 font-display text-2xl font-bold text-[var(--text-primary)]">
                            {t.areasTitle}
                        </h2>
                        <div className="grid gap-4 sm:grid-cols-2">
                            {areas[locale].map((area) => (
                                <div key={area.title} className="rounded-2xl border border-[var(--border)] p-5">
                                    <h3 className="font-bold text-[var(--text-primary)]">{area.title}</h3>
                                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{area.body}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* ── Where to start ──────────────────────────── */}
                    <section aria-labelledby="start-title" className="mt-16">
                        <h2 id="start-title" className="font-display text-2xl font-bold text-[var(--text-primary)]">
                            {t.startTitle}
                        </h2>
                        <p className="mt-2 text-[var(--text-secondary)]">{t.startIntro}</p>
                        <Link
                            href="/es/guia-agentes-produccion"
                            {...trackAttrs("guide_open", "about")}
                            className="mt-6 block rounded-2xl border border-[var(--brand)] bg-[var(--bg-elevated)] p-5 transition-shadow hover:shadow-[var(--shadow-brand-sm)]"
                        >
                            <span className="font-bold text-[var(--text-primary)]">{t.guideTitle}</span>
                            <span className="mt-1 block text-sm text-[var(--text-secondary)]">{t.guideBody}</span>
                        </Link>
                        <ul className="mt-4 space-y-2">
                            {featured.map((post) => (
                                <li key={post.slug}>
                                    <Link
                                        href={`/${locale}/blog/${post.slug}`}
                                        className="group flex items-start gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                                    >
                                        <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[var(--brand-light)] transition-transform group-hover:translate-x-0.5" />
                                        {post.title}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <h3 className="mt-8 text-sm font-bold uppercase tracking-widest text-[var(--text-muted)]">
                            {t.seriesTitle}
                        </h3>
                        <ul className="mt-3 space-y-2">
                            {seriesNames[locale].map((name) => (
                                <li key={name}>
                                    <Link
                                        href={`/${locale}/series/${slugify(name)}`}
                                        className="text-[var(--brand-light)] underline-offset-4 hover:underline"
                                    >
                                        {name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* ── Topics ──────────────────────────────────── */}
                    <section aria-labelledby="write-title" className="mt-16">
                        <h2 id="write-title" className="font-display text-2xl font-bold text-[var(--text-primary)]">
                            {t.writeTitle}
                        </h2>
                        <p className="mt-2 text-[var(--text-secondary)]">{t.writeIntro}</p>
                        <ul className="mt-6 space-y-4">
                            {Object.values(PILLARS).map((pillar) => (
                                <li key={pillar.id}>
                                    <Link
                                        href={`/${locale}/${locale === "es" ? "temas" : "topics"}/${pillar.routeSlug[locale]}`}
                                        className="font-semibold text-[var(--text-primary)] hover:text-[var(--brand)]"
                                    >
                                        {pillar.name[locale]}
                                    </Link>
                                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{pillar.intro[locale]}</p>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* ── Experience ──────────────────────────────── */}
                    <section aria-labelledby="exp-title" className="mt-16">
                        <h2 id="exp-title" className="mb-8 flex items-center gap-3 font-display text-2xl font-bold text-[var(--text-primary)]">
                            <Briefcase className="h-5 w-5 text-[var(--brand-light)]" />
                            {t.experienceTitle}
                        </h2>
                        <div className="space-y-10">
                            {experience[locale].map((item) => (
                                <div
                                    key={`${item.title}-${item.period}`}
                                    className="relative pl-8 before:absolute before:left-0 before:top-1.5 before:h-[calc(100%-8px)] before:w-px before:bg-[var(--border)]"
                                >
                                    <div className="absolute left-[-4px] top-1.5 h-2 w-2 rounded-full border border-[var(--brand)] bg-[var(--bg-base)]" />
                                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                                        <h3 className="text-lg font-bold text-[var(--text-primary)]">{item.title}</h3>
                                        <span className="text-sm font-medium tabular-nums text-[var(--brand-light)]">{item.period}</span>
                                    </div>
                                    <p className="mt-1 text-sm font-medium text-[var(--text-muted)]">{item.company}</p>
                                    <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">{item.description}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* ── Education ───────────────────────────────── */}
                    <section aria-labelledby="edu-title" className="mt-16">
                        <h2 id="edu-title" className="mb-8 flex items-center gap-3 font-display text-2xl font-bold text-[var(--text-primary)]">
                            <GraduationCap className="h-5 w-5 text-[var(--brand-light)]" />
                            {t.educationTitle}
                        </h2>
                        <div className="space-y-6">
                            {education[locale].map((item) => (
                                <div
                                    key={item.degree}
                                    className="relative pl-8 before:absolute before:left-0 before:top-1.5 before:h-[calc(100%-8px)] before:w-px before:bg-[var(--border)]"
                                >
                                    <div className="absolute left-[-4px] top-1.5 h-2 w-2 rounded-full border border-[var(--brand)] bg-[var(--bg-base)]" />
                                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                                        <h3 className="text-base font-bold text-[var(--text-primary)]">{item.degree}</h3>
                                        <span className="text-sm font-medium tabular-nums text-[var(--brand-light)]">{item.period}</span>
                                    </div>
                                    <p className="mt-1 text-sm font-medium text-[var(--text-muted)]">{item.school}</p>
                                </div>
                            ))}
                        </div>
                        <p className="mt-10 text-sm text-[var(--text-muted)]">{t.personal}</p>
                    </section>
                </div>

                {/* ── Sidebar ─────────────────────────────────────── */}
                <aside className="lg:col-span-5">
                    <div className="sticky top-24 space-y-8">
                        <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--bg-elevated)] p-2 shadow-2xl">
                            <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--brand)] to-[var(--accent)]">
                                <span className="font-display text-5xl font-bold text-white/20">JO</span>
                                <Image
                                    src={siteConfig.author.photo}
                                    alt="Jorge Ochoa"
                                    fill
                                    className="object-cover opacity-60 mix-blend-overlay"
                                    sizes="(max-width: 1024px) 100vw, 400px"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                                <div className="absolute bottom-6 left-6 right-6">
                                    <p className="text-sm font-bold uppercase tracking-widest text-white">Built in SV</p>
                                </div>
                            </div>
                        </div>

                        <div className="card p-6">
                            <h3 className="mb-4 font-display font-bold text-[var(--text-primary)]">{t.connectTitle}</h3>
                            <div className="space-y-3">
                                <a href={`mailto:${CONTACT_EMAIL}`} className={linkCard} {...trackAttrs("email_click", "about_sidebar")}>
                                    <Mail className="h-4 w-4" />
                                    {CONTACT_EMAIL}
                                    <ArrowRight className="ml-auto h-4 w-4 opacity-40" />
                                </a>
                                <a href={siteConfig.author.linkedin} target="_blank" rel="noopener noreferrer" className={linkCard} {...trackAttrs("linkedin_click", "about_sidebar")}>
                                    <LinkedInIcon className="h-4 w-4" />
                                    LinkedIn
                                    <ArrowRight className="ml-auto h-4 w-4 opacity-40" />
                                </a>
                                <a href={siteConfig.author.github} target="_blank" rel="noopener noreferrer" className={linkCard}>
                                    <GitHubIcon className="h-4 w-4" />
                                    GitHub
                                    <ArrowRight className="ml-auto h-4 w-4 opacity-40" />
                                </a>
                                <a
                                    href={`https://x.com/${siteConfig.author.twitter.replace("@", "")}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={linkCard}
                                >
                                    <XIcon className="h-4 w-4" />X
                                    <ArrowRight className="ml-auto h-4 w-4 opacity-40" />
                                </a>
                            </div>
                        </div>

                        <div className="card p-6">
                            <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-[var(--text-primary)]">{t.stackTitle}</h3>
                            <div className="flex flex-wrap gap-2">
                                {stack.map((tech) => (
                                    <span
                                        key={tech}
                                        className="rounded-full border border-[var(--border-strong)]/20 bg-[var(--border)] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                                    >
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="card p-6">
                            <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-[var(--text-primary)]">{t.certsTitle}</h3>
                            <ul className="space-y-2">
                                {certifications.map((cert) => (
                                    <li key={cert} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                                        <span className="mt-0.5 shrink-0 text-[var(--brand-light)]">✓</span>
                                        {cert}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
}
