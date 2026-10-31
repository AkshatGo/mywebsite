import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

import { Footer } from "@/components/layout/Footer";
import { Grain } from "@/components/layout/Grain";
import { GridOverlay } from "@/components/layout/GridOverlay";
import { FloatingNav } from "@/components/navigation/FloatingNav";
import { site } from "@/lib/site";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Akshat Godika — Digital Workspace",
    template: "%s — Akshat Godika",
  },
  description: site.description,
  applicationName: "Akshat Godika — Digital Workspace",
  authors: [{ name: site.name, url: site.links.github }],
  creator: site.name,
  keywords: [
    "Akshat Godika",
    "software engineer",
    "machine learning",
    "research",
    "embedded systems",
    "portfolio",
  ],
  openGraph: {
    type: "website",
    siteName: "Akshat Godika",
    title: "Akshat Godika — Digital Workspace",
    description: site.description,
    url: site.url,
  },
  twitter: {
    card: "summary_large_image",
    title: "Akshat Godika — Digital Workspace",
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#111110",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${instrument.variable} ${jetbrains.variable}`}
    >
      <body className="min-h-svh bg-bg text-ink antialiased">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <span id="top" aria-hidden="true" />

        <GridOverlay />
        <Grain />
        <FloatingNav />

        <main id="main" className="relative z-10">
          {children}
        </main>

        <Footer />
      </body>
    </html>
  );
}
