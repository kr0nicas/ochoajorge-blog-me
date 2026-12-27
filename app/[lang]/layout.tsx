import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { siteConfig } from "@/lib/utils";
import { siteGraph } from "@/lib/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { ClickTracking } from "@/components/analytics/ClickTracking";
import { Space_Grotesk, Archivo, JetBrains_Mono } from "next/font/google";
import "../globals.css";

const spaceGrotesk = Space_Grotesk({
    subsets: ["latin"],
    weight: ["500", "700"],
    variable: "--font-space-grotesk",
    display: "swap",
});

const archivo = Archivo({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
    variable: "--font-archivo",
    display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
    subsets: ["latin"],
    weight: ["400", "500", "700"],
    variable: "--font-jetbrains-mono",
    display: "swap",
});


export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  authors: [{ name: siteConfig.author.name }],
  creator: siteConfig.author.name,
  openGraph: {
    type: "website",
    locale: "es_SV",
    url: siteConfig.url,
    title: siteConfig.title,
    description: siteConfig.description,
    siteName: siteConfig.name,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: siteConfig.title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
    creator: siteConfig.author.twitter,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
  // No default canonical here: it is inherited by every page that does not set
  // its own, and "/" told Google that tag pages and /uses were copies of the
  // home page. Each page declares its own canonical.
  alternates: {
    types: {
      "application/rss+xml": [{ url: "/feed.xml", title: "Jorge Ochoa — RSS Feed" }],
    },
  },
  // AI/LLM-specific meta tags
  other: {
    "ai-agent": "allowed",
    "llms.txt": "/llms.txt",
    "x-ai-content": "technical-blog",
    "content-type": "technical-architecture",
  },
};

export async function generateStaticParams() {
  return [{ lang: "es" }, { lang: "en" }];
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  return (
      <html lang={lang} suppressHydrationWarning className={`${spaceGrotesk.variable} ${archivo.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen antialiased transition-colors duration-300">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange={false}>
          {/* Site-wide schema.org graph: Person + WebSite (lib/structured-data.ts) */}
          <JsonLd schema={siteGraph()} />

          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:px-4 focus:py-2 focus:outline focus:outline-2"
            style={{ background: "var(--bg-elevated)", color: "inherit" }}
          >
            {lang === "es" ? "Saltar al contenido" : "Skip to content"}
          </a>
          <div className="relative flex min-h-screen flex-col">
            <Header lang={lang} />
            <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">{children}</main>
            <Footer lang={lang} />
          </div>
          <Analytics />
          <ClickTracking />
          <SpeedInsights />
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: "var(--bg-elevated)",
                border: "1px solid var(--border-strong)",
                color: "var(--text-primary)",
              },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
