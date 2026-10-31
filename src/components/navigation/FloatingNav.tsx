"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, GitBranch, Menu, X } from "lucide-react";
import { site } from "@/lib/site";
import { cn } from "@/lib/cn";

const trackedSections = ["work", "laboratories", "research", "contact"];

export function FloatingNav() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [observedSection, setObservedSection] = useState<string | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  // Derived rather than synchronised: navigating closes the sheet automatically.
  const open = openPath === pathname;
  const active = pathname === "/" ? observedSection : pathname.slice(1);
  const close = () => setOpenPath(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (pathname !== "/") return;

    const elements = trackedSections
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setObservedSection(visible.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.15, 0.5] },
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenPath(null);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    const firstLink = sheetRef.current?.querySelector<HTMLElement>("a, button");
    firstLink?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const isActive = (href: string) => {
    const target = href.includes("#")
      ? href.split("#")[1]
      : href.replace("/", "");
    return Boolean(target) && active === target;
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 pt-3 sm:pt-4">
        <div className="container-page">
          <div
            className={cn(
              "flex items-center justify-between gap-3 rounded-full border px-3 py-2 sm:px-4",
              "transition-colors duration-300",
              scrolled
                ? "border-line bg-bg/85 backdrop-blur-md"
                : "border-line/60 bg-bg/30 backdrop-blur-sm",
            )}
          >
            <Link
              href="/"
              className="group flex items-center gap-2.5"
              aria-label="Akshat Godika — home"
            >
              <span className="grid size-7 place-items-center border border-line font-mono text-[10px] tracking-[0.08em] text-ink2 transition-colors group-hover:border-linestrong group-hover:text-ink">
                AG
              </span>
              <span className="mono-label hidden text-ink2 transition-colors group-hover:text-ink sm:block">
                Akshat Godika
              </span>
            </Link>

            <nav aria-label="Primary" className="hidden md:block">
              <ul className="flex items-center gap-1">
                {site.nav.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive(item.href) ? "page" : undefined}
                      className={cn(
                        "relative inline-flex items-center px-3 py-2",
                        "font-mono text-[11px] uppercase tracking-[0.14em] transition-colors",
                        isActive(item.href)
                          ? "text-ink"
                          : "text-ink3 hover:text-ink2",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="flex items-center gap-1.5">
              <a
                href={site.links.github}
                target="_blank"
                rel="noreferrer noopener"
                className="hidden items-center gap-1.5 px-2 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink3 transition-colors hover:text-ink sm:inline-flex"
              >
                <GitBranch aria-hidden="true" className="size-3.5" />
                <span>GitHub</span>
                <ArrowUpRight aria-hidden="true" className="size-3" />
              </a>

              <button
                ref={triggerRef}
                type="button"
                onClick={() => setOpenPath(open ? null : pathname)}
                aria-expanded={open}
                aria-controls="mobile-navigation"
                aria-label={open ? "Close menu" : "Open menu"}
                className="grid size-9 place-items-center border border-line text-ink2 transition-colors hover:border-linestrong hover:text-ink md:hidden"
              >
                {open ? (
                  <X aria-hidden="true" className="size-4" />
                ) : (
                  <Menu aria-hidden="true" className="size-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={sheetRef}
            id="mobile-navigation"
            className="fixed inset-0 z-40 md:hidden"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-bg/95 backdrop-blur-xl"
              onClick={close}
            />
            <nav
              aria-label="Mobile"
              className="relative flex h-full flex-col justify-between px-[var(--gutter)] pb-10 pt-24"
            >
              <ul className="flex flex-col">
                {site.nav.map((item, index) => (
                  <li key={item.href} className="border-b border-line">
                    <Link
                      href={item.href}
                      onClick={close}
                      className="flex items-baseline justify-between gap-4 py-5"
                    >
                      <span className="display text-[clamp(1.9rem,8vw,2.6rem)] text-ink">
                        {item.label}
                      </span>
                      <span className="mono-label">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col gap-4 pt-8">
                <a
                  href={site.links.github}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink2"
                >
                  <GitBranch aria-hidden="true" className="size-4" />
                  github.com/AkshatGo
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </a>
                <p className="mono-label">Portfolio — 2026</p>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
