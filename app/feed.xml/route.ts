import { siteConfig } from "@/lib/utils";

/**
 * /feed.xml (root) is what the site-wide <link rel="alternate"> and many feed
 * readers ask for. Without this route it fell through to the [lang] page and
 * returned HTML. Send it to the Spanish feed, the site's default locale.
 */
export function GET() {
    return Response.redirect(`${siteConfig.url}/es/feed.xml`, 308);
}
