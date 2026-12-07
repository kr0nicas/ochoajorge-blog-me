import translations from "../config/post-translations.json";
import type { Locale } from "./dictionary";
import { siteConfig, toLocale } from "./utils";

const ES_TO_EN: Record<string, string> = translations.pairs;
const EN_TO_ES: Record<string, string> = Object.fromEntries(
    Object.entries(ES_TO_EN).map(([es, en]) => [en, es])
);

/**
 * Slugs of a post in both locales, or null when the post has no declared
 * translation (most posts are written for one language only).
 */
export function getTranslationPair(slug: string, lang: string): Record<Locale, string> | null {
    if (toLocale(lang) === "es") {
        const en = ES_TO_EN[slug];
        return en ? { es: slug, en } : null;
    }
    const es = EN_TO_ES[slug];
    return es ? { es, en: slug } : null;
}

/** hreflang map (es, en, x-default) for a translated post, or undefined. */
export function postLanguageAlternates(slug: string, lang: string): Record<string, string> | undefined {
    const pair = getTranslationPair(slug, lang);
    if (!pair) return undefined;
    const href = (locale: Locale) => `${siteConfig.url}/${locale}/blog/${pair[locale]}`;
    return { es: href("es"), en: href("en"), "x-default": href("es") };
}
