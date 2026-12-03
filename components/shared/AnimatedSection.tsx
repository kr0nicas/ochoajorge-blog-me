import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

interface AnimatedSectionProps {
    children: React.ReactNode;
    className?: string;
    /** Delay before the animation starts (seconds); used where scroll-driven animations are unsupported */
    delay?: number;
    /** "none" disables the animation */
    direction?: "up" | "left" | "right" | "none";
}

/**
 * AnimatedSection — fade + slide-in on scroll, done in CSS (`.reveal` in
 * globals.css). Server component: ships no JavaScript and respects
 * prefers-reduced-motion.
 */
export function AnimatedSection({ children, className, delay = 0, direction = "up" }: AnimatedSectionProps) {
    const style = delay ? ({ "--reveal-delay": `${delay}s` } as CSSProperties) : undefined;
    return (
        <div className={cn(direction !== "none" && "reveal", className)} style={style}>
            {children}
        </div>
    );
}
