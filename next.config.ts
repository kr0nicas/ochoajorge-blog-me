import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import postRedirects from "./config/post-redirects.json";

// Keep MDX options minimal here: posts are compiled server-side in lib/mdx.tsx
// with next-mdx-remote (remark-gfm, rehype-slug, rehype-autolink-headings,
// rehype-highlight). This config only covers .mdx files used as pages.
const withMDX = createMDX({
  options: {
    remarkPlugins: [],
    rehypePlugins: [],
  },
});

const nextConfig: NextConfig = {
  // Support MDX files as pages
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  output: "standalone",
  // Renamed or merged posts keep their old URLs alive with a 308.
  // Map: config/post-redirects.json ({ lang: { oldSlug: newSlug } }).
  async redirects() {
    return Object.entries(postRedirects as Record<string, Record<string, string>>).flatMap(
      ([lang, map]) =>
        Object.entries(map).map(([from, to]) => ({
          source: `/${lang}/blog/${from}`,
          destination: `/${lang}/blog/${to}`,
          permanent: true,
        }))
    );
  },
  // Markdown version of each post for LLMs and readers: /es/blog/<slug>.md
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/:lang(es|en)/blog/:slug([^/]+)\\.md",
          destination: "/api/markdown/:lang/:slug",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production" ? { exclude: ["error"] } : false,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "6pxof7rpjdk6gkca.public.blob.vercel-storage.com",
      },
    ],
  },
};

export default withMDX(nextConfig);
