"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { id: "features", label: "Features", href: "#features" },
  { id: "how-it-works", label: "How It Works", href: "#how-it-works" },
  { id: "ats-preview", label: "ATS Engine", href: "#ats-preview" },
] as const;

export default function LandingHeader() {
  const dockRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const activeIdRef = useRef<string>(NAV_ITEMS[0].id);

  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const dock = dockRef.current;
    const nav = navRef.current;
    const pill = pillRef.current;
    const progressBar = progressRef.current;

    const handlePointerMove = (e: PointerEvent) => {
      if (!dock) return;
      const rect = dock.getBoundingClientRect();
      dock.style.setProperty("--hx", `${e.clientX - rect.left}px`);
      dock.style.setProperty("--hy", `${e.clientY - rect.top}px`);
    };

    const movePill = (id: string) => {
      const el = linkRefs.current[id];
      if (!pill || !nav || !el) return;
      const navRect = nav.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      if (!elRect.width) return;

      pill.style.width = `${elRect.width}px`;
      pill.style.transform = `translateX(${elRect.left - navRect.left}px)`;
      pill.style.opacity = "1";

      for (const item of NAV_ITEMS) {
        const link = linkRefs.current[item.id];
        if (!link) continue;
        if (item.id === id) {
          link.classList.add("text-on-primary-container");
          link.classList.remove("text-on-surface-variant");
        } else {
          link.classList.remove("text-on-primary-container");
          link.classList.add("text-on-surface-variant");
        }
      }
    };

    const handleResize = () => movePill(activeIdRef.current);

    const updateScrollProgress = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      if (progressBar) progressBar.style.width = `${pct.toFixed(1)}%`;
      if (dock) {
        dock.classList.toggle("border-primary/40", window.scrollY > 24);
      }
    };

    dock?.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", updateScrollProgress, { passive: true });

    let observer: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
        (el): el is HTMLElement => el !== null
      );
      if (sections.length) {
        observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                activeIdRef.current = entry.target.id;
                movePill(entry.target.id);
              }
            }
          },
          { rootMargin: "-35% 0px -50% 0px", threshold: 0.05 }
        );
        for (const sec of sections) observer.observe(sec);
      }
    }

    const rafId = requestAnimationFrame(() => movePill(activeIdRef.current));
    updateScrollProgress();

    return () => {
      cancelAnimationFrame(rafId);
      dock?.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", updateScrollProgress);
      observer?.disconnect();
    };
  }, []);

  const handleNavEnter = (id: string) => {
    const pill = pillRef.current;
    const nav = navRef.current;
    const el = linkRefs.current[id];
    if (!pill || !nav || !el) return;
    const navRect = nav.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    if (!elRect.width) return;

    pill.style.width = `${elRect.width}px`;
    pill.style.transform = `translateX(${elRect.left - navRect.left}px)`;
    pill.style.opacity = "1";

    for (const item of NAV_ITEMS) {
      const link = linkRefs.current[item.id];
      if (!link) continue;
      if (item.id === id) {
        link.classList.add("text-on-primary-container");
        link.classList.remove("text-on-surface-variant");
      } else {
        link.classList.remove("text-on-primary-container");
        link.classList.add("text-on-surface-variant");
      }
    }
  };

  const handleNavClick = (id: string) => {
    activeIdRef.current = id;
    handleNavEnter(id);
  };

  const handleNavLeave = () => {
    handleNavEnter(activeIdRef.current);
  };

  return (
    <header
      id="site-header"
      className="sticky top-0 z-40 px-4 lg:px-6 pt-3 pb-2 pointer-events-none"
    >
      <div
        ref={dockRef}
        id="header-dock"
        className="header-dock pointer-events-auto max-w-7xl mx-auto rounded-full bg-surface-container/85 backdrop-blur-xl border border-outline-variant shadow-[0_12px_36px_rgba(8,11,20,0.65)]"
      >
        {/* Pointer-Tracking Glass Spotlight */}
        <div
          className="header-spotlight pointer-events-none absolute inset-0 rounded-full"
          aria-hidden="true"
        />

        <div className="relative z-10 px-3 sm:px-4 h-14 flex items-center justify-between gap-2 sm:gap-2">
          {/* Left: Brand & Live Engine Status */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="#top"
              className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded-full pr-1"
            >
              <span className="w-8 h-8 rounded-full bg-primary-container border border-primary/50 flex items-center justify-center text-on-primary-container shadow-[0_0_18px_rgba(139,92,246,0.35)] shrink-0">
                <Sparkles className="w-[17px] h-[17px]" aria-hidden="true" />
              </span>
              <span className="font-headline text-xl font-semibold text-on-surface whitespace-nowrap">
                ResuMind AI
              </span>
            </Link>

            <span className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface/80 border border-outline-variant/80 font-mono text-xs font-medium text-on-surface-variant">
              <span className="w-1.5 h-1.5 rounded-full bg-success" />
              <span>Gemini AI</span>
            </span>
          </div>

          {/* Center: Magnetic Sliding-Pill Navigation */}
          <nav
            ref={navRef}
            id="header-nav"
            aria-label="Primary"
            onPointerLeave={handleNavLeave}
            className="hidden md:flex relative items-center p-1 rounded-full bg-surface/75 border border-outline-variant/80"
          >
            <span
              ref={pillRef}
              id="nav-pill-indicator"
              className="nav-pill-indicator pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-primary-container/80 border border-primary/40 opacity-0"
              aria-hidden="true"
            />
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                ref={(el) => {
                  linkRefs.current[item.id] = el;
                }}
                href={item.href}
                onPointerEnter={() => handleNavEnter(item.id)}
                onClick={() => handleNavClick(item.id)}
                className="relative z-10 px-3.5 py-1.5 rounded-full font-label text-sm font-medium text-on-surface-variant hover:text-on-surface transition-colors duration-150"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right: Actions & Mobile Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/auth/login"
              className="hidden sm:inline-flex items-center justify-center px-3.5 py-1.5 rounded-full bg-transparent text-on-surface-variant font-label text-sm font-medium transition-colors duration-150 hover:text-on-surface hover:bg-surface-container-high"
            >
              Log In
            </Link>
            <Link
              href="/resume"
              className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-full bg-primary text-on-primary font-label text-xs font-semibold transition-colors duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary shadow-[0_0_20px_rgba(139,92,246,0.35)] shrink-0"
            >
              <span>Build My Resume</span>
              <ArrowRight className="hidden sm:inline-block w-4 h-4" aria-hidden="true" />
            </Link>

            <button
              id="mobile-nav-toggle"
              type="button"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface/80 border border-outline-variant text-on-surface hover:border-primary/60 transition-colors duration-150 shrink-0 cursor-pointer"
            >
              {mobileOpen ? (
                <X className="w-[18px] h-[18px]" aria-hidden="true" />
              ) : (
                <Menu className="w-[18px] h-[18px]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Bottom Scroll Progress Horizon Line */}
        <div
          className="pointer-events-none absolute bottom-0 left-6 right-6 h-1 bg-outline-variant/30 overflow-hidden rounded-full"
          aria-hidden="true"
        >
          <div
            ref={progressRef}
            id="header-scroll-progress"
            className="h-full w-0 bg-gradient-to-r from-primary via-secondary to-success"
          />
        </div>
      </div>

      {/* Mobile Floating Dropdown Drawer */}
      <div
        id="mobile-nav-drawer"
        className={`${
          mobileOpen ? "block" : "hidden"
        } md:hidden pointer-events-auto max-w-7xl mx-auto mt-2 p-3 rounded-lg bg-surface-container/95 backdrop-blur-xl border border-outline-variant shadow-2xl`}
      >
        <nav aria-label="Mobile" className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-md font-label text-sm font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
            >
              {item.label}
            </a>
          ))}
          <div className="pt-2 mt-1 border-t border-outline-variant flex items-center justify-between gap-2">
            <Link
              href="/auth/login"
              onClick={() => setMobileOpen(false)}
              className="w-full text-center px-3 py-2 rounded-md bg-surface/80 border border-outline-variant font-label text-sm font-medium text-on-surface hover:border-primary/60 transition-colors"
            >
              Log In
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
