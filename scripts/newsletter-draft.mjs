import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { Resend } from "resend";

/**
 * Creates a Resend broadcast DRAFT for a published post. It never sends:
 * review it in Resend (Broadcasts) and press Send there.
 *
 * Usage:
 *   RESEND_API_KEY=... RESEND_AUDIENCE_ID=... npm run newsletter:draft -- <slug> [es|en]
 *
 * The email carries the title, description, the post's keyPoints and a link.
 */

const SITE_URL = "https://www.ochoajorge.me";
const FROM = "Jorge Ochoa <hello@ochoajorge.me>";

const [slug, lang = "es"] = process.argv.slice(2);
if (!slug) {
    console.error("Usage: npm run newsletter:draft -- <slug> [es|en]");
    process.exit(1);
}
const { RESEND_API_KEY, RESEND_AUDIENCE_ID } = process.env;
if (!RESEND_API_KEY || !RESEND_AUDIENCE_ID) {
    console.error("Set RESEND_API_KEY and RESEND_AUDIENCE_ID.");
    process.exit(1);
}

const file = path.join(process.cwd(), "content/posts", lang, `${slug}.mdx`);
if (!fs.existsSync(file)) {
    console.error(`Post not found: ${file}`);
    process.exit(1);
}
const { data } = matter(fs.readFileSync(file, "utf-8"));
if (data.draft) {
    console.error("The post is still a draft (draft: true). Publish it first.");
    process.exit(1);
}

const isSpanish = lang === "es";
const url = `${SITE_URL}/${lang}/blog/${slug}`;
const escape = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const points = Array.isArray(data.keyPoints) ? data.keyPoints : [];

const html = `
<div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px 20px; color: #191919;">
  <p style="font-family: ui-monospace, monospace; font-size: 13px; color: #2f5bd3; margin: 0 0 8px;">// ${isSpanish ? "nuevo artículo" : "new article"}</p>
  <h1 style="font-size: 24px; line-height: 1.3; margin: 0 0 12px;">${escape(data.title)}</h1>
  <p style="font-size: 16px; line-height: 1.6; color: #4f4f4f; margin: 0 0 20px;">${escape(data.description)}</p>
  ${points.length ? `<p style="font-size: 14px; font-weight: 600; margin: 0 0 8px;">${isSpanish ? "En 30 segundos" : "In 30 seconds"}</p>
  <ul style="font-size: 15px; line-height: 1.6; color: #4f4f4f; padding-left: 20px; margin: 0 0 24px;">${points.map((p) => `<li>${escape(p)}</li>`).join("")}</ul>` : ""}
  <a href="${url}" style="display: inline-block; background: #2f5bd3; color: #fff; text-decoration: none; padding: 12px 20px; border-radius: 10px; font-weight: 600;">${isSpanish ? "Leer el artículo" : "Read the article"}</a>
  <p style="margin-top: 32px; font-size: 13px; color: #86888a;">— Jorge Ochoa · <a href="${SITE_URL}" style="color: #2f5bd3;">ochoajorge.me</a><br />
  <a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color: #86888a;">${isSpanish ? "Cancelar suscripción" : "Unsubscribe"}</a></p>
</div>`;

const resend = new Resend(RESEND_API_KEY);
const { data: created, error } = await resend.broadcasts.create({
    audienceId: RESEND_AUDIENCE_ID,
    from: FROM,
    subject: data.title,
    previewText: points[0] ?? data.description,
    name: `${lang}/${slug}`,
    html,
});
if (error) {
    console.error("Resend error:", error);
    process.exit(1);
}
console.log(`Draft created: ${created.id}. Review and send it from Resend → Broadcasts.`);
