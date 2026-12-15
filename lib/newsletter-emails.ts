import { siteConfig } from "@/lib/utils";

export const NEWSLETTER_FROM = "Jorge Ochoa <hello@ochoajorge.me>";

const wrap = (body: string) => `
    <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #191919;">
        ${body}
        <p style="margin-top: 32px; font-size: 14px; color: #86888a;">
            — Jorge Ochoa · <a href="${siteConfig.url}" style="color: #0a66c2;">ochoajorge.me</a>
        </p>
    </div>
`;

const p = (text: string) =>
    `<p style="font-size: 16px; line-height: 1.6; color: #4f4f4f; margin-top: 16px;">${text}</p>`;

export function confirmEmail(lang: "es" | "en", confirmUrl: string) {
    const isSpanish = lang === "es";
    const button = `<p style="margin-top: 24px;"><a href="${confirmUrl}" style="display: inline-block; background: #0a66c2; color: #ffffff; padding: 12px 20px; border-radius: 10px; text-decoration: none; font-weight: 600;">${isSpanish ? "Confirmar suscripción" : "Confirm subscription"}</a></p>`;
    return {
        subject: isSpanish
            ? "Confirma tu suscripción al newsletter de Jorge Ochoa"
            : "Confirm your subscription to Jorge Ochoa's newsletter",
        html: wrap(
            isSpanish
                ? `<h1 style="font-size: 24px; font-weight: 700; margin-bottom: 16px;">Confirma tu correo</h1>
                   ${p("Alguien pidió suscribir esta dirección al newsletter. Si fuiste tú, confirma con el botón. El enlace vence en 48 horas.")}
                   ${button}
                   ${p("Si no fuiste tú, ignora este correo y no recibirás nada más.")}`
                : `<h1 style="font-size: 24px; font-weight: 700; margin-bottom: 16px;">Confirm your email</h1>
                   ${p("Someone asked to subscribe this address to the newsletter. If it was you, confirm with the button. The link expires in 48 hours.")}
                   ${button}
                   ${p("If it wasn't you, ignore this email and you won't hear from us again.")}`
        ),
    };
}

export function welcomeEmail(lang: "es" | "en") {
    const isSpanish = lang === "es";
    return {
        subject: isSpanish
            ? "👋 Bienvenido al newsletter de Jorge Ochoa"
            : "👋 Welcome to Jorge Ochoa's newsletter",
        html: wrap(
            isSpanish
                ? `<h1 style="font-size: 24px; font-weight: 700; margin-bottom: 16px;">Bienvenido 👋</h1>
                   ${p("Gracias por suscribirte. Recibirás mis artículos sobre arquitectura de software, Python, Next.js e IA aplicada cuando los publique.")}
                   ${p("Promesa: sin spam, sin contenido de relleno. Solo cosas que valen tu tiempo.")}`
                : `<h1 style="font-size: 24px; font-weight: 700; margin-bottom: 16px;">Welcome 👋</h1>
                   ${p("Thanks for subscribing. You'll receive my articles on software architecture, Python, Next.js, and applied AI as I publish them.")}
                   ${p("Promise: no spam, no filler content. Only things worth your time.")}`
        ),
    };
}
