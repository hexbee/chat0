import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { cn } from "@/lib/utils";

import "./globals.css";

export const metadata: Metadata = {
  title: "AI Chat Starter",
  description:
    "A Next.js 15 starter template with Tailwind CSS and the Vercel AI SDK.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "h-full bg-background text-foreground",
        GeistSans.variable,
        GeistMono.variable,
      )}
    >
      <body
        className={cn(
          "flex min-h-screen flex-col bg-background",
          GeistSans.className,
          GeistMono.className,
        )}
      >
        {children}
      </body>
    </html>
  );
}
