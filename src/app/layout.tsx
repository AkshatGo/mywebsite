import type { Metadata, Viewport } from "next";
import { Courier_Prime, Newsreader } from "next/font/google";
import "./globals.css";

import { Footer } from "@/components/layout/Footer";
import { Grain } from "@/components/layout/Grain";
import { FloatingNav } from "@/components/navigation/FloatingNav";
import { site } from "@/lib/site";

// One family for reading and display, one typewriter for what is typed on a case file.
const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-newsreader",
  display: "swap",
});

const courier = Courier_Prime({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-courier",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Akshat Godika — Case Files",
    template: "%s — Akshat Godika",
  },
  description: site.description,
  applicationName: "Akshat Godika — Case Files",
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
    title: "Akshat Godika — Case Files",
    description: site.description,
    url: site.url,
  },
  twitter: {
    card: "summary_large_image",
    title: "Akshat Godika — Case Files",
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#f2eadc",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${courier.variable}`}
    >
      <body className="min-h-svh bg-bg text-ink antialiased">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <span id="top" aria-hidden="true" />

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
