import type { NextConfig } from "next";
import createMDX from "@next/mdx";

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
