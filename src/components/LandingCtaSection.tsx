"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";

const STATUS_MESSAGES = [
  "Optimizing impact bullets...",
  "Matching ATS keywords...",
  "Verifying A4 print layout...",
  "Summary & ATS 94/100 Ready",
];

export default function LandingCtaSection() {
  const [statusIndex, setStatusIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % STATUS_MESSAGES.length);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  return (
    <section
      id="ats-preview"
      className="py-8 lg:py-16 border-b border-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <div className="relative overflow-hidden p-6 md:p-8 lg:p-12 rounded-lg cta-moving-gradient border border-outline-variant grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Continuously Rotating Aurora Gradient Layer */}
          <div className="cta-aurora-orbit" aria-hidden="true" />

          {/* Subtle Drifting Ambient Radial Glows */}
          <div
            className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-primary/20 blur-3xl animate-cta-float"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-secondary/20 blur-3xl animate-cta-float-slow"
            aria-hidden="true"
          />

          {/* Left Column: Animated CTA Copy & Actions */}
          <div className="relative z-10 lg:col-span-6 flex flex-col items-start text-left gap-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-outline-variant">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
              </span>
              <span className="font-mono text-[13px] font-medium text-secondary">
                Gemini AI · Instant ATS Check
              </span>
            </div>

            <h2 className="font-headline text-[28px] leading-[34px] lg:text-[36px] lg:leading-[44px] tracking-[-0.4px] lg:tracking-[-0.7px] font-semibold text-on-surface text-balance">
              Your Next Opportunity Starts With a Better Resume.
            </h2>

            <p className="font-body text-base leading-[26px] text-on-surface-variant max-w-xl text-pretty">
              Manage multiple role-specific resumes, refine every section with Gemini AI, and verify ATS readiness in minutes.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/auth/register"
                className="group inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-primary text-on-primary font-label text-sm font-semibold transition-all duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
              >
                <span>Create Your Resume</span>
                <ArrowRight
                  className="w-[18px] h-[18px] transition-transform duration-150 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>

              <a
                href="#features"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-surface border border-outline-variant text-on-surface font-label text-sm font-medium transition-colors duration-150 hover:bg-surface-container-high hover:border-outline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
              >
                Review Features
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-on-surface-variant">
              <span className="inline-flex items-center gap-1.5 font-label text-xs font-medium">
                <CheckCircle2
                  className="w-4 h-4 text-success"
                  aria-hidden="true"
                />
                5-Step Guided Builder
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-xs font-medium">
                <CheckCircle2
                  className="w-4 h-4 text-secondary"
                  aria-hidden="true"
                />
                A4 Print-Ready PDF
              </span>
            </div>
          </div>

          {/* Right Column: Animated Live ATS & Resume Preview Stage */}
          <div className="relative z-10 lg:col-span-6">
            <div className="relative p-6 rounded-md bg-surface border border-outline-variant flex flex-col gap-4 overflow-hidden">
              {/* Animated Top Status Bar */}
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant">
                <div className="flex items-center gap-1.5">
                  <Sparkles
                    className="w-4 h-4 text-on-primary-container animate-pulse"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[13px] font-medium text-on-surface">
                    {STATUS_MESSAGES[statusIndex]}
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-success/20 text-success font-mono text-xs tabular-nums">
                  ATS 94/100
                </span>
              </div>

              {/* Animated A4 Mini Document with Sweeping Scan Beam */}
              <div className="relative rounded-sm bg-paper text-on-paper p-4 flex flex-col gap-2.5 shadow-lg overflow-hidden animate-cta-float">
                <div
                  className="pointer-events-none absolute left-0 right-0 h-0.5 bg-secondary shadow-[0_0_12px_2px_rgba(56,189,248,0.65)] animate-cta-scan"
                  aria-hidden="true"
                />

                <div className="flex items-baseline justify-between border-b border-on-paper/20 pb-2">
                  <span className="font-title text-base font-semibold text-on-paper">
                    Alex Rivera
                  </span>
                  <span className="font-mono text-xs text-on-paper/70">
                    Senior Full-Stack Engineer
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-xs font-medium text-on-paper/80">
                    AI-Enhanced Summary
                  </span>
                  <div className="h-2 w-full rounded-sm bg-on-paper/15" />
                  <div className="h-2 w-11/12 rounded-sm bg-on-paper/15" />
                  <div className="h-2 w-3/4 rounded-sm bg-on-paper/10" />
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="px-2 py-0.5 rounded-sm bg-primary-container text-on-primary-container font-mono text-xs">
                    Next.js 16
                  </span>
                  <span className="px-2 py-0.5 rounded-sm bg-secondary-container text-on-secondary-container font-mono text-xs">
                    TypeScript
                  </span>
                  <span className="px-2 py-0.5 rounded-sm bg-on-paper/10 text-on-paper font-mono text-xs">
                    Gemini AI
                  </span>
                </div>
              </div>

              {/* Floating Telemetry Footer Row */}
              <div className="grid grid-cols-2 gap-2 animate-cta-float-slow">
                <div className="p-2 rounded bg-surface-container border border-outline-variant flex items-center justify-between gap-2">
                  <span className="font-label text-xs text-on-surface-variant">
                    Keyword Match
                  </span>
                  <span className="font-mono text-[13px] font-medium text-secondary tabular-nums">
                    18 / 19
                  </span>
                </div>
                <div className="p-2 rounded bg-surface-container border border-outline-variant flex items-center justify-between gap-2">
                  <span className="font-label text-xs text-on-surface-variant">
                    Format Check
                  </span>
                  <span className="font-mono text-[13px] font-medium text-success">
                    Passed
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
