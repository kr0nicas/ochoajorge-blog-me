import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { StartHereHub } from "@/components/pillars/StartHereHub";
import { localizedAlternates } from "@/lib/utils";

interface Props {
    params: Promise<{ lang: string }>;
}

export const metadata: Metadata = {
    title: "Empieza aquí",
    description:
        "Rutas de lectura para quien llega nuevo: construir con IA, agentes en producción, arquitectura y seguridad, en el orden en que conviene leerlas.",
    alternates: localizedAlternates("es", { es: "/empieza-aqui", en: "/start-here" }),
};

export default async function EmpiezaAquiPage({ params }: Props) {
    const { lang } = await params;
    if (lang !== "es") redirect("/en/start-here");
    return <StartHereHub lang="es" />;
}
