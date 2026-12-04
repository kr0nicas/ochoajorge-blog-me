/**
 * Card artwork. A card shows its title right below the image, so the image
 * must not repeat it. Only text-free cover art qualifies: the Gemini covers
 * in public/og-images, minus the older ones that were rendered as title cards.
 * Every other post (title-card covers, remote covers we cannot vet) gets the
 * text-free CSS art from <CoverArt>. The generated OG image (cover + title)
 * is untouched and still used for social sharing.
 */

/** Covers in public/og-images that have the post title baked in. */
const TITLE_CARD_COVERS = new Set([
    "agentes-ia-en-kubernetes-deploy-y-escalado",
    "ai-native-seo-preparando-tu-blog-para-la-era-de-los-agentes",
    "arquitectura-hexagonal-agentes-ia-patrones-mcp",
    "deuda-tecnica-en-la-era-de-la-ia-mitos-y-realidades",
    "go-para-backend-de-agentes-por-que-y-cuando",
    "governance-a-escala-kpmg-despliega-276000-agentes-ia-con-microsoft-agent-365",
    "hacking-blanco-arquitectura-software-defensas-capas-cloud-first",
    "ingenieria-software-era-ia-mas-alla-vibe-coding",
    "innova-ia-integrar-agentes-arquitecturas-enterprise-sin-romper-stack",
    "innova-ia-produccion-monitorabilidad-observabilidad-sistemas-multi-agente",
    "los-4-hackers-mas-influyentes-su-legado-en-2026",
    "mcp-en-produccion-patrones-de-integracion-real",
    "rag-con-pgvector-arquitectura-a-escala",
    "solid-en-microservicios-cuando-aplicar-y-cuando-es-excesivo",
    "yahoo-seller-agent-graph-technologies-para-decision-autonoma-con-gobernanza",
]);

/** The text-free cover for a card, or null when the card should use <CoverArt>. */
export function cardCover(post: { coverImage?: string }): string | null {
    const match = /^\/og-images\/([^/]+)\.(jpe?g|png|webp)$/.exec(post.coverImage ?? "");
    if (!match || TITLE_CARD_COVERS.has(match[1])) return null;
    return post.coverImage ?? null;
}
