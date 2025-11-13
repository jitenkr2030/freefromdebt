import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import Providers from "@/components/providers";
import Favicon from "@/components/favicon";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FreeFromDebt - Smart Debt Management",
  description: "AI-powered debt management and payoff tracking application with gamification features.",
  keywords: ["FreeFromDebt", "debt management", "financial planning", "AI", "gamification"],
  authors: [{ name: "FreeFromDebt Team" }],
  openGraph: {
    title: "FreeFromDebt - Smart Debt Management",
    description: "AI-powered debt management and payoff tracking application",
    url: "https://freefromdebt.com",
    siteName: "FreeFromDebt",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FreeFromDebt - Smart Debt Management",
    description: "AI-powered debt management and payoff tracking application",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <Providers>
          <Favicon />
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
