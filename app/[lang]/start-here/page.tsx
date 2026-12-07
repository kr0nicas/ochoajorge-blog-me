import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { StartHereHub } from "@/components/pillars/StartHereHub";
import { localizedAlternates } from "@/lib/utils";

interface Props {
    params: Promise<{ lang: string }>;
}

export const metadata: Metadata = {
    title: "Start here",
    description:
        "Reading paths for first-time readers: building with AI, agents in production, architecture and security, in the order worth reading them.",
    alternates: localizedAlternates("en", { es: "/empieza-aqui", en: "/start-here" }),
};

export default async function StartHerePage({ params }: Props) {
    const { lang } = await params;
    if (lang !== "en") redirect("/es/empieza-aqui");
    return <StartHereHub lang="en" />;
}
