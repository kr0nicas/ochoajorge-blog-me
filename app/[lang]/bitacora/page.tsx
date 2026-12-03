import type { Metadata } from "next";
import { EDITORIAL_LINES } from "@/lib/editorial-lines";
import { EditorialLineLanding } from "@/components/editorial/EditorialLineLanding";
import { localizedAlternates, siteConfig } from "@/lib/utils";

export const revalidate = 60;

const LINE = EDITORIAL_LINES.bitacora;

interface Props {
    params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { lang } = await params;
    const locale = lang === "en" ? "en" : "es";
    return {
        title: LINE.name[locale],
        description: LINE.intro[locale],
        alternates: {
            ...localizedAlternates(lang, { es: `/${LINE.route}`, en: `/${LINE.route}` }),
            types: { "application/rss+xml": `${siteConfig.url}/${lang}/${LINE.route}/feed.xml` },
        },
    };
}

export default async function Page({ params }: Props) {
    const { lang } = await params;
    return <EditorialLineLanding lang={lang === "en" ? "en" : "es"} line={LINE} />;
}
