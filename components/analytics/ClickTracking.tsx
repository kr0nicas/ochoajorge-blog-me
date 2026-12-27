"use client";

import { useEffect } from "react";
import { track } from "@vercel/analytics";
import { isAnalyticsEvent } from "@/lib/analytics-events";

const MIDDLE_BUTTON = 1;

/**
 * One listener for every element marked with trackAttrs(), so links stay in
 * Server Components. It runs in the capture phase, before a link navigates.
 */
export function ClickTracking() {
    useEffect(() => {
        const report = (event: MouseEvent) => {
            // "auxclick" also fires for the right button, which opens nothing.
            if (event.type === "auxclick" && event.button !== MIDDLE_BUTTON) return;
            if (!(event.target instanceof Element)) return;

            const element = event.target.closest<HTMLElement>("[data-track]");
            const name = element?.dataset.track;
            if (!isAnalyticsEvent(name)) return;
            track(name, { location: element?.dataset.trackLocation ?? "unknown" });
        };

        document.addEventListener("click", report, true);
        document.addEventListener("auxclick", report, true);
        return () => {
            document.removeEventListener("click", report, true);
            document.removeEventListener("auxclick", report, true);
        };
    }, []);

    return null;
}
