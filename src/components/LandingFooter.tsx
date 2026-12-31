"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Sparkles, ArrowUp } from "lucide-react";

export default function LandingFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const blob1Ref = useRef<SVGEllipseElement>(null);
  const blob2Ref = useRef<SVGEllipseElement>(null);
  const blob3Ref = useRef<SVGEllipseElement>(null);

  useEffect(() => {
    const footer = footerRef.current;
    const stage = stageRef.current;
    const b1 = blob1Ref.current;
    const b2 = blob2Ref.current;
    const b3 = blob3Ref.current;
    if (!footer || !stage || !b1 || !b2 || !b3) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let animId = 0;
    let targetX = 600;
    let targetY = 60;
    let isPointerActive = false;

    let x1 = 600;
    let y1 = 60;
    let x2 = 560;
    let y2 = 62;
    let x3 = 640;
    let y3 = 58;

    const onPointerMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      isPointerActive = true;
      targetX = Math.max(
        40,
        Math.min(1160, ((e.clientX - rect.left) / rect.width) * 1200)
      );
      targetY = Math.max(
        15,
        Math.min(105, ((e.clientY - rect.top) / rect.height) * 120)
      );
    };

    const onPointerLeave = () => {
      isPointerActive = false;
    };

    footer.addEventListener("pointermove", onPointerMove);
    footer.addEventListener("pointerleave", onPointerLeave);

    const animateTorch = (time: number) => {
      const t = time * 0.001;
      if (!isPointerActive) {
        targetX = 600 + Math.sin(t * 0.85) * 430;
        targetY = 60 + Math.cos(t * 1.35) * 22;
      }

      x1 += (targetX - x1) * 0.16;
      y1 += (targetY - y1) * 0.16;
      x2 += (x1 - x2) * 0.085;
      y2 += (y1 - y2) * 0.085;
      x3 += (x2 - x3) * 0.05;
      y3 += (y2 - y3) * 0.05;

      const speed = Math.min(90, Math.hypot(targetX - x1, targetY - y1));
      const rx1 = 185 + speed * 0.75 + Math.sin(t * 2.1) * 12;
      const ry1 = 72 + Math.cos(t * 1.7) * 8;
      const rx2 = 155 + speed * 1.1;
      const rx3 = 135 + speed * 1.35;

      b1.setAttribute("cx", x1.toFixed(1));
      b1.setAttribute("cy", y1.toFixed(1));
      b1.setAttribute("rx", rx1.toFixed(1));
      b1.setAttribute("ry", ry1.toFixed(1));

      b2.setAttribute("cx", x2.toFixed(1));
      b2.setAttribute("cy", y2.toFixed(1));
      b2.setAttribute("rx", rx2.toFixed(1));

      b3.setAttribute("cx", x3.toFixed(1));
      b3.setAttribute("cy", y3.toFixed(1));
      b3.setAttribute("rx", rx3.toFixed(1));

      animId = requestAnimationFrame(animateTorch);
    };

    animId = requestAnimationFrame(animateTorch);

    return () => {
      cancelAnimationFrame(animId);
      footer.removeEventListener("pointermove", onPointerMove);
      footer.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <footer
      ref={footerRef}
      id="site-footer"
      className="relative bg-surface border-t border-outline-variant overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 lg:px-6 pt-8 pb-6 flex flex-col gap-8">
        {/* Clean Editorial Footer Columns */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Brand & Status Column */}
          <div className="md:col-span-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <a
                href="#top"
                className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded"
              >
                <span className="w-8 h-8 rounded bg-surface-container border border-outline-variant flex items-center justify-center text-primary">
                  <Sparkles className="w-[18px] h-[18px]" aria-hidden="true" />
                </span>
                <span className="font-headline text-xl font-semibold text-on-surface">
                  ResuMind AI
                </span>
              </a>
            </div>
            <p className="font-body text-sm leading-[22px] text-on-surface-variant max-w-sm text-pretty">
              Intelligent resume workspace powered by Google Gemini AI. Craft ATS-verified resumes with live 3D previews and structured A4 exports.
            </p>
            <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-surface-container border border-outline-variant">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
              </span>
              <span className="font-mono text-xs text-on-surface-variant">
                All systems operational
              </span>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6">
            <div className="flex flex-col gap-2">
              <span className="font-label text-sm font-medium text-on-surface">
                Product
              </span>
              <ul className="flex flex-col gap-2.5">
                <li>
                  <a
                    href="#features"
                    className="font-body text-sm text-on-surface-variant hover:text-on-surface transition-colors"
                  >
                    AI Features
                  </a>
                </li>
                <li>
                  <a
                    href="#how-it-works"
                    className="font-body text-sm text-on-surface-variant hover:text-on-surface transition-colors"
                  >
                    3-Step Process
                  </a>
                </li>
                <li>
                  <a
                    href="#ats-preview"
                    className="font-body text-sm text-on-surface-variant hover:text-on-surface transition-colors"
                  >
                    ATS Engine
                  </a>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label text-sm font-medium text-on-surface">
                Workspace
              </span>
              <ul className="flex flex-col gap-2.5">
                <li>
                  <Link
                    href="/resume"
                    className="font-body text-sm text-on-surface-variant hover:text-on-surface transition-colors"
                  >
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    href="/resume/create"
                    className="font-body text-sm text-on-surface-variant hover:text-on-surface transition-colors"
                  >
                    5-Step Editor
                  </Link>
                </li>
                <li>
                  <Link
                    href="/resume/ai-tools"
                    className="font-body text-sm text-on-surface-variant hover:text-on-surface transition-colors"
                  >
                    AI &amp; ATS Studio
                  </Link>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-2 col-span-2 sm:col-span-1">
              <span className="font-label text-sm font-medium text-on-surface">
                Architecture
              </span>
              <ul className="flex flex-col gap-2.5">
                <li className="font-mono text-xs text-on-surface-variant">
                  Next.js 16 · React 19
                </li>
                <li className="font-mono text-xs text-on-surface-variant">
                  Google Gemini AI
                </li>
                <li className="font-mono text-xs text-on-surface-variant">
                  MongoDB · Mongoose
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Precision Monochrome Fluid-Torch Wordmark & Legal Row */}
        <div className="flex flex-col gap-4 pt-2">
          <div
            ref={stageRef}
            id="footer-wordmark-stage"
            className="relative w-full py-2 overflow-hidden"
          >
            <svg
              viewBox="0 0 1200 120"
              className="w-full h-auto select-none pointer-events-none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id="footerTorchFill"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.38" />
                  <stop offset="50%" stopColor="#F8FAFC" stopOpacity="0.52" />
                  <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.38" />
                </linearGradient>
                <radialGradient id="torchBlobGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </radialGradient>
                <mask id="footerTorchMask">
                  <rect width="1200" height="120" fill="#000000" />
                  <ellipse
                    ref={blob1Ref}
                    cx="600"
                    cy="60"
                    rx="190"
                    ry="75"
                    fill="url(#torchBlobGrad)"
                  />
                  <ellipse
                    ref={blob2Ref}
                    cx="560"
                    cy="62"
                    rx="150"
                    ry="62"
                    fill="url(#torchBlobGrad)"
                  />
                  <ellipse
                    ref={blob3Ref}
                    cx="640"
                    cy="58"
                    rx="130"
                    ry="54"
                    fill="url(#torchBlobGrad)"
                  />
                </mask>
              </defs>

              {/* Whisper-Quiet Architectural Base */}
              <text
                x="50%"
                y="92"
                textAnchor="middle"
                fill="none"
                stroke="rgba(148, 163, 184, 0.14)"
                strokeWidth="1"
                fontFamily="var(--font-exo-2), sans-serif"
                fontWeight="700"
                fontSize="96"
                letterSpacing="18"
              >
                RESUMIND AI
              </text>

              {/* Precision Fluid-Torch Revealed Platinum Layer */}
              <text
                x="50%"
                y="92"
                textAnchor="middle"
                fill="url(#footerTorchFill)"
                stroke="rgba(248, 250, 252, 0.45)"
                strokeWidth="0.75"
                fontFamily="var(--font-exo-2), sans-serif"
                fontWeight="700"
                fontSize="96"
                letterSpacing="18"
                mask="url(#footerTorchMask)"
              >
                RESUMIND AI
              </text>
            </svg>
          </div>

          <div className="pt-4 border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="font-label text-xs font-medium text-on-surface-variant">
              ResuMind AI — Intelligent Resume Workspace
            </span>
            <div className="flex items-center gap-4">
              <span className="font-mono text-[13px] font-medium text-on-surface-variant">
                Built for high-signal engineering resumes
              </span>
              <a
                href="#top"
                className="inline-flex items-center gap-1 font-mono text-xs text-on-surface-variant hover:text-on-surface transition-colors"
              >
                <span>Top</span>
                <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
