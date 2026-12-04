import { GUIDE } from "./flagship-guide";
import { getPostBySlug } from "./posts";
import { siteConfig } from "./utils";

/** Render the flagship guide as a standalone Markdown checklist. */
export function guideToMarkdown(): string {
    const lines: string[] = [
        `# ${GUIDE.title}`,
        "",
        `Jorge Ochoa · ${siteConfig.url}/es/${GUIDE.slug} · Actualizada ${GUIDE.updated}`,
        "",
        ...GUIDE.intro.flatMap((p) => [p, ""]),
    ];
    for (const section of GUIDE.sections) {
        lines.push(`## ${section.title}`, "", section.why, "");
        for (const check of section.checks) lines.push(`- [ ] ${check}`);
        const reads = section.reads
            .map((slug) => getPostBySlug(slug, "es"))
            .filter((post): post is NonNullable<typeof post> => post !== null);
        if (reads.length > 0) {
            lines.push("", "Para profundizar:", "");
            for (const post of reads) lines.push(`- [${post.title}](${siteConfig.url}/es/blog/${post.slug})`);
        }
        lines.push("");
    }
    lines.push("---", "", `Puedes compartirla citando la fuente: Ochoa, Jorge. "${GUIDE.title}". ${siteConfig.url}/es/${GUIDE.slug}`, "");
    return lines.join("\n");
}
