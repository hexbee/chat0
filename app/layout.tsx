import type { Metadata } from "next";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Chat Companion",
  description: "Conversational UI powered by the Vercel AI SDK"
};

export default function RootLayout({
  children
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className="h-full">
      <body
        className={`${inter.className} flex min-h-screen flex-col bg-background text-foreground`}
      >
        {children}
      </body>
    </html>
  );
}
