import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });

// The CMS is private: never indexed, English only (content *fields* are multi-language).
export const metadata: Metadata = { title: { default: "Admin", template: "%s · Vora Labs Admin" }, robots: { index: false, follow: false } };

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body className="min-h-screen bg-surface antialiased">{children}</body>
    </html>
  );
}
