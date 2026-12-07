import type { EditorialLineId } from "./editorial-lines";
import type { PillarId } from "./pillars";

export interface Post {
    slug: string;
    title: string;
    description: string;
    date: string;
    tags: string[];
    draft: boolean;
    coverImage?: string;
    readingTime?: number; // minutes, prose + code (see lib/post-markdown.ts)
    /** Words of prose, without code or JSX */
    wordCount?: number;
    /** 3 key takeaways shown above the post (frontmatter `keyPoints`) */
    keyPoints?: string[];
    /** Last meaningful revision, "YYYY-MM-DD" (frontmatter `updated`) */
    updated?: string;
    series?: {
        name: string;
        part: number;
    };
    featured?: boolean;
    lang?: "es" | "en";
    ogTitle?: string;
    ogDescription?: string;
    ogImage?: string;
    resources?: Array<{
        label: string;
        url: string;
    }>;
    /** Canonical section (see lib/pillars.ts); absent = unassigned */
    pillar?: PillarId;
    /** Editorial line: "bitacora" (project log) or "radar" (new tech and why it matters) */
    type?: EditorialLineId;
}

export interface PostWithContent extends Post {
    content: string;
}
