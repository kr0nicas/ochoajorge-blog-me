import { getPostsByType } from "@/lib/posts";
import { siteConfig } from "@/lib/utils";
import { rssResponse } from "@/lib/feed";
import { EDITORIAL_LINES } from "@/lib/editorial-lines";
import { NextRequest } from "next/server";

const LINE = EDITORIAL_LINES.bitacora;

/** RSS feed for one editorial line: /[lang]/bitacora/feed.xml */
export async function GET(_request: NextRequest, { params }: { params: Promise<{ lang: string }> }) {
    const { lang } = await params;
    const locale = lang === "en" ? "en" : "es";
    return rssResponse({
        lang,
        posts: getPostsByType(LINE.id, lang),
        title: `${siteConfig.name} · ${LINE.name[locale]}`,
        description: LINE.intro[locale],
        feedPath: `/${lang}/${LINE.route}/feed.xml`,
        sitePath: `/${lang}/${LINE.route}`,
    });
}

export async function generateStaticParams() {
    return [{ lang: "es" }, { lang: "en" }];
}
