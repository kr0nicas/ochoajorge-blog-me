import Image from "next/image";
import { cardCover } from "@/lib/cover";
import { PILLARS, type PillarId } from "@/lib/pillars";
import { cn } from "@/lib/utils";

/**
 * Card image: the post's text-free cover art, or a CSS composition in the
 * OG style (grid + pillar glow + kicker) when the post has none. Neither
 * repeats the title, which the card shows right below. Decorative: alt="".
 */
export function CoverArt({
    post,
    lang,
    sizes,
    priority,
    className,
}: {
    post: { coverImage?: string; pillar?: PillarId };
    lang: string;
    sizes: string;
    priority?: boolean;
    className?: string;
}) {
    const src = cardCover(post);
    if (src) {
        return (
            <Image
                src={src}
                alt=""
                width={1200}
                height={630}
                priority={priority}
                sizes={sizes}
                className={cn("aspect-[1200/630] w-full object-cover", className)}
            />
        );
    }
    const pillar = post.pillar ? PILLARS[post.pillar] : null;
    const hue = pillar?.hue ?? "blue";
    return (
        <div
            aria-hidden="true"
            className={cn("cover-art relative aspect-[1200/630] w-full overflow-hidden", `cover-art--${hue}`, className)}
        >
            {pillar && (
                <span className="absolute bottom-[12%] left-[7%] font-mono text-xs text-[var(--cover-kicker)] sm:text-sm">
                    {`// ${pillar.name[lang === "en" ? "en" : "es"]}`}
                </span>
            )}
        </div>
    );
}
