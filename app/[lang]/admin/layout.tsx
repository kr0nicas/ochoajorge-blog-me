import type { Metadata } from "next";

// Admin tools must never be indexed (robots.txt also disallows /*/admin/).
export const metadata: Metadata = {
    title: "Admin",
    robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return children;
}
