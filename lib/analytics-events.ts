/**
 * Custom events sent to Vercel Web Analytics. Names are the same in Spanish and
 * English: the page path already says the language.
 *
 * Only the event name and where it happened are sent. Never add personal data
 * (emails, names, free text) to an event.
 */
export const ANALYTICS_EVENTS = [
    /** Button that leads to the contact section ("Hablemos", "Escríbeme"). */
    "contact_click",
    /** mailto: link. */
    "email_click",
    /** Link to the author's LinkedIn profile. */
    "linkedin_click",
    /** Link that opens the agents-in-production guide. */
    "guide_open",
    /** Guide checklist (.md) or "save as PDF". */
    "guide_download",
    /** Newsletter form accepted. The subscription still needs the email confirmation. */
    "newsletter_submit",
] as const;

export type AnalyticsEvent = (typeof ANALYTICS_EVENTS)[number];

export function isAnalyticsEvent(value: string | undefined): value is AnalyticsEvent {
    return (ANALYTICS_EVENTS as readonly string[]).includes(value ?? "");
}

/**
 * Attributes that make a link or button report a click. They work in Server
 * Components: components/analytics/ClickTracking.tsx listens for the clicks.
 */
export function trackAttrs(event: AnalyticsEvent, location: string) {
    return { "data-track": event, "data-track-location": location };
}
