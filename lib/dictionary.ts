export const dictionaries = {
    es: {
        nav: {
            topics: "Temas",
            blog: "Blog",
            projects: "Proyectos",
            about: "Sobre mí",
            uses: "Stack",
            search: "Buscar...",
        },
        hero: {
            role: "Arquitecto de software · San Salvador",
            headline: "Llevo agentes de IA y plataformas cloud",
            headlineAccent: "a producción",
            subtitle: "Más de 14 años construyendo software, desde plataformas corporativas en la nube hasta productos propios hechos con agentes de IA. Aquí escribo sobre cómo diseñar, operar y gobernar esos agentes cuando dejan de ser un demo.",
            availability: "Escucho propuestas de roles de arquitectura, plataforma e IA aplicada, remotos o híbridos.",
            contactCta: "Hablemos",
            guideCta: "Guía de agentes en producción",
        },
        footer: {
            built_with: "Construido con",
            rights: "Todos los derechos reservados",
        },
        blog: {
            read_more: "Leer más",
            reading_time: "min de lectura",
            posted_on: "Publicado el",
            tags: "Etiquetas",
            series: "Serie",
            part: "Parte",
            back: "Volver",
            discussion: "Discusión",
        },
        newsletter: {
            heading: "Aprendamos juntos",
            description: "Artículos sobre arquitectura de software, Python, Next.js e IA aplicada. Sin spam, sin relleno — solo contenido que vale tu tiempo.",
            placeholder: "tu@email.com",
            button: "Suscribirse",
            disclaimer: "Sin spam. Cancela cuando quieras.",
        },
    },
    en: {
        nav: {
            topics: "Topics",
            blog: "Blog",
            projects: "Projects",
            about: "About",
            uses: "Uses",
            search: "Search...",
        },
        hero: {
            role: "Software architect · San Salvador",
            headline: "I take AI agents and cloud platforms",
            headlineAccent: "to production",
            subtitle: "14+ years building software, from enterprise cloud platforms to my own products built with AI agents. Here I write about designing, running, and governing those agents once they stop being a demo.",
            availability: "I'm open to software architecture, platform, and applied AI roles, remote or hybrid.",
            contactCta: "Let's talk",
            guideCta: "AI agents guide (Spanish)",
        },
        footer: {
            built_with: "Built with",
            rights: "All rights reserved",
        },
        blog: {
            read_more: "Read more",
            reading_time: "min read",
            posted_on: "Posted on",
            tags: "Tags",
            series: "Series",
            part: "Part",
            back: "Back",
            discussion: "Discussion",
        },
        newsletter: {
            heading: "Let's learn together",
            description: "Articles on software architecture, Python, Next.js, and applied AI. No spam, no filler — only content worth your time.",
            placeholder: "you@email.com",
            button: "Subscribe",
            disclaimer: "No spam. Unsubscribe anytime.",
        },
    },
};

export type Locale = keyof typeof dictionaries;

export const getDictionary = (locale: Locale) => dictionaries[locale] ?? dictionaries.es;
