"use client";

import { useEffect, useRef, useState } from "react";
import {
  FilePenLine,
  Sparkles,
  CheckCircle2,
  FileEdit,
  BadgeCheck,
} from "lucide-react";

const STAGE_META = [
  { label: "Stage 1 · Raw Notes Input", rx: 6, ry: -10 },
  { label: "Stage 2 · Gemini AI Rewrite", rx: 4, ry: 0 },
  { label: "Stage 3 · ATS-Verified A4", rx: 6, ry: 10 },
] as const;

export default function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeStep, setActiveStep] = useState<0 | 1 | 2>(0);
  const [isHovered, setIsHovered] = useState(false);
  const [pointerTilt, setPointerTilt] = useState({ rx: 0, ry: 0 });
  const [scrollTilt, setScrollTilt] = useState({ rx: 0, ry: 0 });

  // Auto-cycle through the 3 stages when not hovered
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || isHovered) return;

    const timer = setInterval(() => {
      setActiveStep((prev) => ((prev + 1) % 3) as 0 | 1 | 2);
    }, 3500);

    return () => clearInterval(timer);
  }, [isHovered]);

  // Smoothly rotate 3D rig as the user scrolls past the section
  useEffect(() => {
    const handleScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = Math.max(
        -1,
        Math.min(1, (vh * 0.5 - (rect.top + rect.height * 0.5)) / vh)
      );
      setScrollTilt({
        rx: progress * 6,
        ry: progress * 10,
      });
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 18;
    const rx = -((e.clientY - rect.top) / rect.height - 0.5) * 14;
    setPointerTilt({ rx, ry });
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    setPointerTilt({ rx: 0, ry: 0 });
  };

  const base = STAGE_META[activeStep];
  const totalRx = base.rx + pointerTilt.rx + scrollTilt.rx;
  const totalRy = base.ry + pointerTilt.ry + scrollTilt.ry;

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="py-8 lg:py-16 border-b border-outline-variant relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 lg:px-6 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-2 max-w-2xl">
            <h2 className="font-headline text-[28px] leading-[34px] lg:text-[36px] lg:leading-[44px] tracking-[-0.4px] lg:tracking-[-0.7px] font-semibold text-on-surface text-balance">
              From raw notes to interview-ready in three steps
            </h2>
            <p className="font-body text-base leading-[26px] text-on-surface-variant text-pretty">
              A guided 3D workflow from structured input to Gemini AI refinement and ATS-verified A4 output.
            </p>
          </div>
          <span className="self-start md:self-auto px-3 py-1 rounded-full bg-surface-container border border-outline-variant font-mono text-[13px] font-medium text-secondary">
            Interactive 3D Pipeline
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Interactive 3D Resume Transformation Stage */}
          <div className="lg:col-span-6">
            <div
              onPointerEnter={() => setIsHovered(true)}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              style={{ perspective: "1000px" }}
              className="relative w-full h-[380px] lg:h-[440px] rounded-lg bg-surface-container border border-outline-variant overflow-hidden flex items-center justify-center p-6"
            >
              {/* Subtle Ambient Glow */}
              <div
                className="pointer-events-none absolute -top-20 -left-20 w-64 h-64 rounded-full bg-primary/15 blur-3xl"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -bottom-20 -right-20 w-64 h-64 rounded-full bg-secondary/15 blur-3xl"
                aria-hidden="true"
              />

              {/* Top HUD Overlay */}
              <div className="pointer-events-none absolute top-4 left-4 right-4 z-20 flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface/90 backdrop-blur-md border border-outline-variant">
                  <span
                    className="w-2 h-2 rounded-full bg-secondary animate-pulse"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[13px] font-medium text-on-surface">
                    {base.label}
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-surface/90 backdrop-blur-md border border-outline-variant font-mono text-xs text-on-primary-container">
                  3D Live
                </span>
              </div>

              {/* 3D Perspective Rig */}
              <div
                className="relative w-full max-w-sm transition-transform duration-300 ease-out"
                style={{
                  transform: `rotateX(${totalRx}deg) rotateY(${totalRy}deg)`,
                  transformStyle: "preserve-3d",
                }}
              >
                {/* Step 1 View: Raw Notes & 5-Step Input */}
                {activeStep === 0 && (
                  <div className="relative p-4 rounded-md bg-surface border border-primary/50 shadow-2xl flex flex-col gap-3">
                    <div className="absolute -top-3 -right-3 px-2.5 py-1 rounded-full bg-primary-container border border-primary/50 font-mono text-xs text-on-primary-container shadow-lg">
                      5-Step Input
                    </div>
                    <div className="flex items-center gap-2 pb-2 border-b border-outline-variant">
                      <FileEdit
                        className="w-[18px] h-[18px] text-on-primary-container"
                        aria-hidden="true"
                      />
                      <span className="font-title text-base font-semibold text-on-surface">
                        Raw Experience Notes
                      </span>
                    </div>
                    <div className="p-3 rounded bg-surface-container border border-outline-variant font-mono text-xs text-on-surface-variant flex flex-col gap-1.5">
                      <span>- built react dashboard for team</span>
                      <span>- made page load faster</span>
                      <span>- used typescript &amp; node.js</span>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="px-2 py-0.5 rounded bg-surface-container border border-outline-variant font-mono text-xs text-on-surface-variant">
                        Info · Edu · Skills
                      </span>
                      <span className="font-label text-xs font-medium text-secondary">
                        Ready for AI →
                      </span>
                    </div>
                  </div>
                )}

                {/* Step 2 View: Gemini AI Rewrite & ATS Check */}
                {activeStep === 1 && (
                  <div className="relative p-4 rounded-md bg-surface border border-secondary/60 shadow-2xl flex flex-col gap-3">
                    <div className="absolute -top-3 -right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary-container border border-secondary/50 font-mono text-xs text-on-secondary-container shadow-lg">
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      Gemini AI
                    </div>
                    <div className="flex items-center justify-between pb-2 border-b border-outline-variant">
                      <span className="font-title text-base font-semibold text-on-surface">
                        AI Bullet Enhancement
                      </span>
                      <span className="font-mono text-xs text-success">
                        +42% Impact
                      </span>
                    </div>
                    <div className="p-2.5 rounded bg-surface-container border border-outline-variant flex flex-col gap-1">
                      <span className="font-label text-xs text-on-surface-variant line-through">
                        Made page load faster
                      </span>
                      <span className="font-label text-xs text-secondary">
                        Architected React 19 platform, cutting hydration latency by 42%.
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 p-2 rounded bg-surface-container border border-outline-variant">
                      <span className="font-mono text-xs text-on-surface-variant">
                        ATS Keywords
                      </span>
                      <span className="font-mono text-xs text-secondary">
                        18 / 19 Matched
                      </span>
                    </div>
                  </div>
                )}

                {/* Step 3 View: ATS-Verified A4 Resume Output */}
                {activeStep === 2 && (
                  <div className="relative p-4 rounded-md bg-surface border border-success/60 text-on-surface shadow-2xl flex flex-col gap-2.5">
                    <div className="absolute -top-3 -right-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-success/60 font-mono text-xs text-success shadow-lg">
                      <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      ATS 92/100
                    </div>
                    <div className="pb-2 border-b border-outline-variant flex items-center justify-between gap-2">
                      <span className="font-title text-base font-semibold text-on-surface">
                        Maya Lin
                      </span>
                      <span className="font-mono text-xs text-on-surface-variant">
                        Staff Frontend Engineer
                      </span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <span className="font-label text-xs text-success">
                        Professional Summary
                      </span>
                      <div className="h-2 w-full rounded-sm bg-surface-container-highest" />
                      <div className="h-2 w-11/12 rounded-sm bg-surface-container-highest" />
                      <div className="h-2 w-4/5 rounded-sm bg-surface-container-high" />
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="px-2 py-0.5 rounded-sm bg-primary-container text-on-primary-container font-mono text-xs">
                        React 19
                      </span>
                      <span className="px-2 py-0.5 rounded-sm bg-secondary-container text-on-secondary-container font-mono text-xs">
                        TypeScript
                      </span>
                      <span className="px-2 py-0.5 rounded-sm bg-surface-container border border-outline-variant text-on-surface font-mono text-xs">
                        A4 PDF
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Interactive Stage Selector */}
              <div className="absolute bottom-4 left-4 right-4 z-20 p-2 rounded-md bg-surface/90 backdrop-blur-md border border-outline-variant flex items-center justify-between gap-1.5">
                {[
                  { id: 0 as const, label: "1. Notes" },
                  { id: 1 as const, label: "2. Gemini AI" },
                  { id: 2 as const, label: "3. A4 Ready" },
                ].map((btn) => (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => setActiveStep(btn.id)}
                    className={`flex-1 px-2.5 py-1.5 rounded font-mono text-xs transition-colors duration-150 ${
                      activeStep === btn.id
                        ? "bg-primary-container text-on-primary-container font-medium"
                        : "text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Animated Connected 3-Step Cards */}
          <div className="lg:col-span-6 relative pl-6 border-l border-outline-variant flex flex-col gap-4">
            {/* Step 1 */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => setActiveStep(0)}
              onMouseEnter={() => {
                setIsHovered(true);
                setActiveStep(0);
              }}
              onMouseLeave={() => setIsHovered(false)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActiveStep(0);
                }
              }}
              className={`relative p-4 rounded-md bg-surface-container border flex flex-col gap-2 transition-all duration-300 hover:-translate-y-0.5 cursor-pointer ${
                activeStep === 0
                  ? "border-primary/60"
                  : "border-outline-variant hover:border-primary/40"
              }`}
            >
              <span
                className="absolute -left-[29px] top-6 w-2.5 h-2.5 rounded-full bg-primary ring-4 ring-surface"
                aria-hidden="true"
              />
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                    <FilePenLine className="w-[18px] h-[18px]" aria-hidden="true" />
                  </span>
                  <h3 className="font-title text-lg font-semibold text-on-surface">
                    Enter Your Information.
                  </h3>
                </div>
                <span className="font-mono text-[13px] font-medium text-on-primary-container tabular-nums">
                  Step 1
                </span>
              </div>
              <p className="font-body text-sm leading-[22px] text-on-surface-variant">
                Walk through our 5-step editor covering personal details, education, skills, projects, and work history.
              </p>
              <div className="p-2 rounded bg-surface border border-outline-variant flex items-center justify-between gap-1">
                <span className="px-2 py-0.5 rounded-sm bg-primary-container text-on-primary-container font-mono text-xs">
                  1. Info
                </span>
                <span className="font-mono text-xs text-on-surface-variant">
                  2. Edu
                </span>
                <span className="font-mono text-xs text-on-surface-variant">
                  3. Skills
                </span>
                <span className="font-mono text-xs text-on-surface-variant">
                  4-5
                </span>
              </div>
            </div>

            {/* Step 2 */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => setActiveStep(1)}
              onMouseEnter={() => {
                setIsHovered(true);
                setActiveStep(1);
              }}
              onMouseLeave={() => setIsHovered(false)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActiveStep(1);
                }
              }}
              className={`relative p-4 rounded-md bg-surface-container border flex flex-col gap-2 transition-all duration-300 hover:-translate-y-0.5 cursor-pointer ${
                activeStep === 1
                  ? "border-secondary/60"
                  : "border-outline-variant hover:border-secondary/40"
              }`}
            >
              <span
                className="absolute -left-[29px] top-6 w-2.5 h-2.5 rounded-full bg-secondary ring-4 ring-surface"
                aria-hidden="true"
              />
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                    <Sparkles className="w-[18px] h-[18px]" aria-hidden="true" />
                  </span>
                  <h3 className="font-title text-lg font-semibold text-on-surface">
                    Let AI Improve Your Content.
                  </h3>
                </div>
                <span className="font-mono text-[13px] font-medium text-secondary tabular-nums">
                  Step 2
                </span>
              </div>
              <p className="font-body text-sm leading-[22px] text-on-surface-variant">
                Generate summaries, sharpen bullet points, and run an instant ATS compatibility check with Gemini AI.
              </p>
              <div className="p-2 rounded bg-surface border border-outline-variant flex items-center justify-between gap-2">
                <span className="font-label text-xs font-medium text-secondary">
                  AI Summary Ready
                </span>
                <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-xs font-medium">
                  Apply
                </span>
              </div>
            </div>

            {/* Step 3 */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => setActiveStep(2)}
              onMouseEnter={() => {
                setIsHovered(true);
                setActiveStep(2);
              }}
              onMouseLeave={() => setIsHovered(false)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActiveStep(2);
                }
              }}
              className={`relative p-4 rounded-md bg-surface-container border flex flex-col gap-2 transition-all duration-300 hover:-translate-y-0.5 cursor-pointer ${
                activeStep === 2
                  ? "border-success/60"
                  : "border-outline-variant hover:border-success/40"
              }`}
            >
              <span
                className="absolute -left-[29px] top-6 w-2.5 h-2.5 rounded-full bg-success ring-4 ring-surface"
                aria-hidden="true"
              />
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-success/20 text-success flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-[18px] h-[18px]" aria-hidden="true" />
                  </span>
                  <h3 className="font-title text-lg font-semibold text-on-surface">
                    Preview and Complete Your Resume.
                  </h3>
                </div>
                <span className="font-mono text-[13px] font-medium text-success tabular-nums">
                  Step 3
                </span>
              </div>
              <p className="font-body text-sm leading-[22px] text-on-surface-variant">
                Review your structured white A4 resume preview and keep multiple tailored versions ready in your dashboard.
              </p>
              <div className="p-2 rounded bg-surface border border-outline-variant flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-on-surface tabular-nums">
                  A4 · ATS 92/100
                </span>
                <span className="font-label text-xs font-medium text-success">
                  Print-Ready
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
