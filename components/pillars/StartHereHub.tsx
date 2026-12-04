import Link from "next/link";
import { PILLAR_IDS, PILLARS } from "@/lib/pillars";
import { START_HERE } from "@/lib/start-here";
import { StartHere } from "@/components/pillars/StartHere";

/** Hub page: one curated reading path per pillar, for first-time readers. Server component. */
export function StartHereHub({ lang }: { lang: "es" | "en" }) {
    const isSpanish = lang === "es";
    const base = isSpanish ? "temas" : "topics";
    const pillars = PILLAR_IDS.filter((id) => (START_HERE[lang][id]?.length ?? 0) > 0);

    return (
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
            <p className="kicker mb-2">{isSpanish ? "// empieza aquí" : "// start here"}</p>
            <h1 className="font-display text-4xl font-bold text-[var(--text-primary)] sm:text-5xl">
                {isSpanish ? "Si vienes de cero, empieza aquí" : "New here? Start here"}
            </h1>
            <p className="mt-3 text-lg text-[var(--text-secondary)]">
                {isSpanish
                    ? "Elige el problema que tienes hoy y lee en este orden. Cada ruta toma una tarde."
                    : "Pick the problem you have today and read in this order. Each path takes an afternoon."}
            </p>

            {pillars.map((id) => (
                <div key={id}>
                    <StartHere
                        lang={lang}
                        pillarId={id}
                        headingLevel={2}
                        title={PILLARS[id].name[lang]}
                    />
                    <Link
                        href={`/${lang}/${base}/${PILLARS[id].routeSlug[lang]}`}
                        className="mt-2 inline-block font-mono text-xs text-[var(--brand)] no-underline hover:opacity-80"
                    >
                        {isSpanish ? "ver todo el tema →" : "see the whole topic →"}
                    </Link>
                </div>
            ))}
        </div>
    );
}
