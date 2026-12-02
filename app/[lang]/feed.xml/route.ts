import { getAllPosts } from "@/lib/posts";
import { siteConfig } from "@/lib/utils";
import { rssResponse } from "@/lib/feed";
import { NextRequest } from "next/server";

/** Localized RSS feed with every published post: /[lang]/feed.xml */
export async function GET(_request: NextRequest, { params }: { params: Promise<{ lang: string }> }) {
    const { lang } = await params;
    return rssResponse({
        lang,
        posts: getAllPosts(lang),
        title: `${siteConfig.name} Blog`,
        description:
            lang === "es" ? siteConfig.description : "Software architecture, Python, Next.js and AI systems.",
        feedPath: `/${lang}/feed.xml`,
        sitePath: `/${lang}`,
    });
}

export async function generateStaticParams() {
    return [{ lang: "es" }, { lang: "en" }];
}
