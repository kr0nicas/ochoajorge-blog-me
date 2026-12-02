import type { Post } from "./types";
import { siteConfig } from "./utils";

interface FeedOptions {
    lang: string;
    posts: Post[];
    /** Channel title */
    title: string;
    description: string;
    /** Path of the feed itself, e.g. "/es/radar/feed.xml" */
    feedPath: string;
    /** Path of the HTML page the feed mirrors, e.g. "/es/radar" */
    sitePath: string;
}

const escapeCdata = (value: string) => value.replace(/]]>/g, "]]]]><![CDATA[>");

/** Build an RSS 2.0 response for a list of posts. */
export function rssResponse({ lang, posts, title, description, feedPath, sitePath }: FeedOptions): Response {
    const feedUrl = `${siteConfig.url}${feedPath}`;
    const items = posts
        .map((post) => {
            const url = `${siteConfig.url}/${lang}/blog/${post.slug}`;
            return `
        <item>
            <title><![CDATA[${escapeCdata(post.title)}]]></title>
            <link>${url}</link>
            <guid isPermaLink="true">${url}</guid>
            <pubDate>${new Date(post.date).toUTCString()}</pubDate>
            <description><![CDATA[${escapeCdata(post.description)}]]></description>
            ${(post.tags ?? []).map((tag) => `<category><![CDATA[${escapeCdata(tag)}]]></category>`).join("")}
        </item>`;
        })
        .join("");

    const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
    <channel>
        <title><![CDATA[${escapeCdata(title)}]]></title>
        <link>${siteConfig.url}${sitePath}</link>
        <description><![CDATA[${escapeCdata(description)}]]></description>
        <language>${lang}</language>
        <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
        <atom:link href="${feedUrl}" rel="self" type="application/rss+xml" />
        ${items}
    </channel>
</rss>`;

    return new Response(xml, {
        headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "s-maxage=3600, stale-while-revalidate",
        },
    });
}
