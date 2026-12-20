import Link from "next/link";
import { ArrowUp, GitBranch } from "lucide-react";
import { site } from "@/lib/site";

const footerNav = [
  { href: "/", label: "Library" },
  { href: "/work", label: "Work" },
  { href: "/research", label: "Research" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/quick-index", label: "Quick index" },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line">
      <div className="container-page py-14 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="display text-[clamp(2rem,4vw,3rem)] uppercase leading-none text-ink">
              Akshat Godika
            </p>
            <p className="mono-label mt-4">Digital workspace — {year}</p>
            <p className="mt-6 max-w-[40ch] text-sm leading-relaxed text-ink3">
              {site.tagline} Built as a static-first Next.js application with a
              warm-monochrome design system.
            </p>
          </div>

          <nav aria-label="Footer" className="lg:col-span-3">
            <p className="mono-label">Navigate</p>
            <ul className="mt-4 space-y-2.5">
              {footerNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="link-quiet font-mono text-[11px] uppercase tracking-[0.12em]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <p className="mono-label">Elsewhere</p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a
                  href={site.links.github}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="link-quiet inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em]"
                >
                  <GitBranch aria-hidden="true" className="size-3.5" />
                  GitHub
                </a>
              </li>
            </ul>

            <p className="mono-label mt-8">Colophon</p>
            <p className="mt-3 font-mono text-[10px] uppercase leading-relaxed tracking-[0.1em] text-ink3">
              Next.js · TypeScript · Tailwind · GSAP · Three.js
            </p>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
          <p className="mono-label">
            © {year} Akshat Godika — All rights reserved
          </p>
          <a
            href="#top"
            className="group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink3 transition-colors hover:text-ink"
          >
            Back to top
            <ArrowUp
              aria-hidden="true"
              className="size-3.5 transition-transform group-hover:-translate-y-0.5"
            />
          </a>
        </div>
      </div>
    </footer>
  );
}
