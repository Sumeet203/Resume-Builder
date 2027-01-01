"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const ORBIT_CARDS = {
  ats: {
    depth: 1.0,
    phase: 0.0,
    base: "rotateY(14deg) rotateX(6deg) translateZ(16px)",
  },
  ai: {
    depth: 1.2,
    phase: 1.4,
    base: "rotateY(-14deg) rotateX(6deg) translateZ(20px)",
  },
  resume: {
    depth: 1.5,
    phase: 2.8,
    base: "rotateY(-3deg) rotateX(3deg) translateZ(48px)",
  },
  keywords: {
    depth: 1.1,
    phase: 4.1,
    base: "rotateY(14deg) rotateX(-6deg) translateZ(18px)",
  },
  export: {
    depth: 1.3,
    phase: 5.4,
    base: "rotateY(-14deg) rotateX(-6deg) translateZ(22px)",
  },
} as const;

export default function LandingHeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heroSection = sectionRef.current;
    const canvas = canvasRef.current;
    const rig = rigRef.current;
    if (!heroSection || !canvas) return;

    const cards = rig ? Array.from(rig.querySelectorAll<HTMLElement>("[data-orbit-depth]")) : [];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isDesktop = () => window.innerWidth >= 1024;

    let targetNx = 0;
    let targetNy = 0;
    let curNx = 0;
    let curNy = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = heroSection.getBoundingClientRect();
      targetNx = (e.clientX - rect.left) / rect.width - 0.5;
      targetNy = (e.clientY - rect.top) / rect.height - 0.5;
    };

    const handlePointerLeave = () => {
      targetNx = 0;
      targetNy = 0;
    };

    heroSection.addEventListener("pointermove", handlePointerMove);
    heroSection.addEventListener("pointerleave", handlePointerLeave);

    const ctx = canvas.getContext("2d");
    let cw = 0;
    let ch = 0;
    let dpr = 1;

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = heroSection.clientWidth;
      ch = heroSection.clientHeight;
      canvas.width = Math.max(1, Math.floor(cw * dpr));
      canvas.height = Math.max(1, Math.floor(ch * dpr));
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const drawTunnel = (progress: number) => {
      if (!ctx || !cw || !ch) return;
      ctx.clearRect(0, 0, cw, ch);

      const vx = (isDesktop() ? cw * 0.69 : cw * 0.5) + curNx * 36;
      const vy = ch * 0.48 + curNy * 24;

      // Ambient core glow behind orbital stage
      const grad = ctx.createRadialGradient(vx, vy, 12, vx, vy, Math.max(cw, ch) * 0.58);
      grad.addColorStop(0, "rgba(139, 92, 246, 0.22)");
      grad.addColorStop(0.42, "rgba(56, 189, 248, 0.08)");
      grad.addColorStop(1, "rgba(8, 11, 20, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cw, ch);

      // Converging 3D perspective rays from outer edges to vanishing point
      const rays: [number, number][] = [
        [0, 0],
        [cw * 0.25, 0],
        [cw * 0.5, 0],
        [cw * 0.75, 0],
        [cw, 0],
        [cw, ch * 0.32],
        [cw, ch * 0.68],
        [cw, ch],
        [cw * 0.75, ch],
        [cw * 0.5, ch],
        [cw * 0.25, ch],
        [0, ch],
        [0, ch * 0.68],
        [0, ch * 0.32],
      ];
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(139, 92, 246, 0.20)";
      ctx.beginPath();
      for (const [rx, ry] of rays) {
        ctx.moveTo(rx, ry);
        ctx.lineTo(vx, vy);
      }
      ctx.stroke();

      // Infinitely advancing depth frames (z from 0 -> 1, exponential perspective)
      const frameCount = 9;
      for (let i = 0; i < frameCount; i++) {
        const z = (i / frameCount + progress) % 1;
        const scale = Math.pow(z, 2.15);
        if (scale < 0.02) continue;

        const left = vx - vx * scale;
        const right = vx + (cw - vx) * scale;
        const top = vy - vy * scale;
        const bottom = vy + (ch - vy) * scale;

        const alpha = Math.sin(z * Math.PI) * 0.34;
        ctx.strokeStyle =
          i % 3 === 0
            ? `rgba(56, 189, 248, ${(alpha * 0.85).toFixed(3)})`
            : `rgba(139, 92, 246, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 0.8 + scale * 0.8;
        ctx.strokeRect(left, top, right - left, bottom - top);
      }
    };

    const updateCards = (t: number) => {
      if (!cards.length) return;
      const desktop = isDesktop();
      for (const card of cards) {
        if (!desktop) {
          card.style.transform = "none";
          continue;
        }
        const depth = parseFloat(card.dataset.orbitDepth || "1");
        const phase = parseFloat(card.dataset.orbitPhase || "0");
        const floatY = reducedMotion ? 0 : Math.sin(t * 0.0014 + phase) * 6 * depth;
        const floatX = reducedMotion ? 0 : Math.cos(t * 0.0011 + phase) * 4 * depth;
        const tx = (curNx * 22 * depth + floatX).toFixed(1);
        const ty = (curNy * 16 * depth + floatY).toFixed(1);
        const base = card.dataset.baseTransform || "";
        card.style.transform = `perspective(1200px) translate3d(${tx}px, ${ty}px, 0) ${base}`;
      }
    };

    // Draw crisp initial frame immediately
    drawTunnel(0.18);
    updateCards(0);

    let rafId = 0;
    const handleReducedResize = () => {
      drawTunnel(0.18);
      updateCards(0);
    };

    if (!reducedMotion) {
      let lastTs = performance.now();
      let tunnelProgress = 0.18;

      const tick = (ts: number) => {
        const dt = Math.min((ts - lastTs) / 1000, 0.05);
        lastTs = ts;

        curNx += (targetNx - curNx) * 0.08;
        curNy += (targetNy - curNy) * 0.08;

        tunnelProgress = (tunnelProgress + dt * 0.14) % 1;
        drawTunnel(tunnelProgress);
        updateCards(ts);

        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    } else {
      window.addEventListener("resize", handleReducedResize);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      heroSection.removeEventListener("pointermove", handlePointerMove);
      heroSection.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("resize", handleReducedResize);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero-section"
      className="relative overflow-hidden border-b border-outline-variant bg-surface"
    >
      {/* Infinite Moving 3D Wireframe Tunnel Canvas */}
      <canvas
        ref={canvasRef}
        id="hero-tunnel-canvas"
        className="pointer-events-none absolute inset-0 w-full h-full"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 lg:px-6 py-8 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column: Copy & CTAs */}
        <div className="lg:col-span-5 flex flex-col gap-6 z-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-surface-container border border-outline-variant font-mono text-xs font-medium text-secondary">
              Gemini AI
            </span>
            <span className="px-2.5 py-1 rounded-full bg-surface-container border border-outline-variant font-mono text-xs font-medium text-on-surface-variant">
              ATS 94%
            </span>
            <span className="px-2.5 py-1 rounded-full bg-surface-container border border-outline-variant font-mono text-xs font-medium text-on-surface-variant">
              5-Step
            </span>
            <span className="px-2.5 py-1 rounded-full bg-surface-container border border-outline-variant font-mono text-xs font-medium text-on-surface-variant">
              A4 PDF
            </span>
          </div>

          <h1 className="font-display text-[32px] leading-[38px] lg:text-[56px] lg:leading-[64px] tracking-[-0.6px] lg:tracking-[-1.1px] font-bold text-on-surface text-balance">
            Build a Resume That Gets You Noticed.
          </h1>

          <p className="font-body text-base leading-[26px] text-on-surface-variant max-w-prose text-pretty">
            Create professional, ATS-friendly resumes with the power of AI. Write better, present smarter, and move closer to your next opportunity.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Link
              href="/resume"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-primary text-on-primary font-label text-sm font-semibold transition-colors duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
            >
              <span>Build My Resume</span>
              <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
            </Link>

            <a
              href="#features"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-surface-container/80 backdrop-blur-md border border-outline-variant text-on-surface font-label text-sm font-medium transition-colors duration-150 hover:bg-surface-container-high hover:border-outline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
            >
              Explore Features
            </a>
          </div>

          <div className="pt-4 border-t border-outline-variant grid grid-cols-3 gap-4 max-w-md">
            <div className="flex flex-col">
              <span className="font-mono text-xl font-semibold text-on-surface tabular-nums">
                94%
              </span>
              <span className="font-label text-xs font-medium text-on-surface-variant">
                Avg. ATS Parse Rate
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-mono text-xl font-semibold text-secondary tabular-nums">
                5 Steps
              </span>
              <span className="font-label text-xs font-medium text-on-surface-variant">
                Guided Builder
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-mono text-xl font-semibold text-primary tabular-nums">
                A4 PDF
              </span>
              <span className="font-label text-xs font-medium text-on-surface-variant">
                Print-Ready Output
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Symmetrical 3D Orbital Card Cloud */}
        <div className="lg:col-span-7">
          <div id="hero-orbital-stage" className="hero-orbit-stage relative w-full lg:h-[540px]">
            {/* Central Holographic Wireframe Prism & Data-Bus Connectors (Desktop Backdrop) */}
            <div
              className="pointer-events-none hidden lg:flex absolute inset-0 z-0 items-center justify-center"
              aria-hidden="true"
            >
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 680 540" fill="none">
                <path
                  d="M120 96 L245 215"
                  stroke="#10B981"
                  strokeOpacity="0.4"
                  strokeWidth="1.25"
                  className="hero-bus-line"
                />
                <path
                  d="M560 96 L435 215"
                  stroke="#8B5CF6"
                  strokeOpacity="0.45"
                  strokeWidth="1.25"
                  className="hero-bus-line"
                />
                <path
                  d="M120 444 L245 325"
                  stroke="#38BDF8"
                  strokeOpacity="0.4"
                  strokeWidth="1.25"
                  className="hero-bus-line"
                />
                <path
                  d="M560 444 L435 325"
                  stroke="#8B5CF6"
                  strokeOpacity="0.45"
                  strokeWidth="1.25"
                  className="hero-bus-line"
                />
                {/* Precision Corner Reticle Brackets around Center Resume */}
                <path d="M196 178 L196 158 L216 158" stroke="#38BDF8" strokeOpacity="0.55" strokeWidth="1.5" />
                <path d="M484 178 L484 158 L464 158" stroke="#8B5CF6" strokeOpacity="0.55" strokeWidth="1.5" />
                <path d="M196 362 L196 382 L216 382" stroke="#8B5CF6" strokeOpacity="0.55" strokeWidth="1.5" />
                <path d="M484 362 L484 382 L464 382" stroke="#38BDF8" strokeOpacity="0.55" strokeWidth="1.5" />
              </svg>

              {/* Counter-Rotating Geometric Diamond Wireframe Prism */}
              <div className="relative w-72 h-72 flex items-center justify-center">
                <div className="hero-prism-outer absolute inset-0 rounded-lg border border-primary/25 shadow-[0_0_80px_rgba(139,92,246,0.16)]" />
                <div className="hero-prism-inner absolute inset-6 rounded-lg border border-secondary/25 bg-surface-container/25" />
              </div>
            </div>

            {/* Orbital 3D Card Cloud */}
            <div
              ref={rigRef}
              id="hero-orbital-rig"
              className="hero-orbit-rig relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4 lg:block lg:relative lg:w-full lg:h-full"
            >
              {/* Card 1 (Top-Left Quadrant): ATS Score Sparkline */}
              <div
                data-orbit-depth={ORBIT_CARDS.ats.depth}
                data-orbit-phase={ORBIT_CARDS.ats.phase}
                data-base-transform={ORBIT_CARDS.ats.base}
                className="hero-orbit-card lg:absolute lg:top-4 lg:left-2 lg:w-52 p-4 rounded-md bg-surface-container/90 backdrop-blur-md border border-outline-variant hover:border-success/60 shadow-xl flex flex-col gap-2"
                style={{ transform: ORBIT_CARDS.ats.base }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-on-surface-variant">
                    ATS Score
                  </span>
                  <span className="font-mono text-xs font-medium text-success tabular-nums">
                    +26%
                  </span>
                </div>
                <span className="font-mono text-xl font-semibold text-on-surface tabular-nums">
                  94 / 100
                </span>
                <svg viewBox="0 0 180 38" className="w-full h-9" aria-hidden="true">
                  <polyline
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="2"
                    points="4,32 32,29 58,31 86,20 114,22 144,9 176,5"
                  />
                </svg>
              </div>

              {/* Card 2 (Top-Right Quadrant): Gemini AI Rewrite */}
              <div
                data-orbit-depth={ORBIT_CARDS.ai.depth}
                data-orbit-phase={ORBIT_CARDS.ai.phase}
                data-base-transform={ORBIT_CARDS.ai.base}
                className="hero-orbit-card lg:absolute lg:top-4 lg:right-2 lg:w-56 p-4 rounded-md bg-surface-container/90 backdrop-blur-md border border-outline-variant hover:border-primary/60 shadow-xl flex flex-col gap-2"
                style={{ transform: ORBIT_CARDS.ai.base }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-on-primary-container">
                    Gemini AI
                  </span>
                  <span className="font-mono text-xs font-medium text-on-surface-variant">
                    Summary
                  </span>
                </div>
                <span className="font-title text-base font-semibold text-on-surface">
                  Impact Quantified
                </span>
                <span className="font-body text-xs text-on-surface-variant">
                  &ldquo;Cut SSR hydration latency by 42% across 18M+ sessions.&rdquo;
                </span>
              </div>

              {/* Card 3 (Dead-Center Focal): Crisp A4 Resume Identity */}
              <div className="lg:absolute lg:inset-0 lg:flex lg:items-center lg:justify-center lg:pointer-events-none z-20 sm:col-span-2 lg:col-span-1">
                <div
                  data-orbit-depth={ORBIT_CARDS.resume.depth}
                  data-orbit-phase={ORBIT_CARDS.resume.phase}
                  data-base-transform={ORBIT_CARDS.resume.base}
                  className="hero-orbit-card pointer-events-auto w-full lg:w-64 p-4 rounded-md bg-paper text-on-paper border border-outline-variant/40 shadow-2xl flex flex-col gap-2.5"
                  style={{ transform: ORBIT_CARDS.resume.base }}
                >
                  <div className="pb-2 border-b border-on-paper/15 flex items-center justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="font-title text-base font-semibold text-on-paper">
                        Alex Rivera
                      </span>
                      <span className="font-mono text-xs font-medium text-on-paper/75">
                        Staff Frontend
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-sm bg-primary-container text-on-primary-container font-mono text-xs font-medium">
                      A4
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="h-2 w-full rounded-sm bg-on-paper/15" />
                    <div className="h-2 w-10/12 rounded-sm bg-on-paper/15" />
                    <div className="h-2 w-3/4 rounded-sm bg-on-paper/10" />
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="px-2 py-0.5 rounded-sm bg-primary-container text-on-primary-container font-mono text-xs font-medium">
                      React 19
                    </span>
                    <span className="px-2 py-0.5 rounded-sm bg-secondary-container text-on-secondary-container font-mono text-xs font-medium">
                      TypeScript
                    </span>
                  </div>
                </div>
              </div>

              {/* Card 4 (Bottom-Left Quadrant): Keyword Match Matrix */}
              <div
                data-orbit-depth={ORBIT_CARDS.keywords.depth}
                data-orbit-phase={ORBIT_CARDS.keywords.phase}
                data-base-transform={ORBIT_CARDS.keywords.base}
                className="hero-orbit-card lg:absolute lg:bottom-4 lg:left-2 lg:w-52 p-4 rounded-md bg-surface-container/90 backdrop-blur-md border border-outline-variant hover:border-secondary/60 shadow-xl flex flex-col gap-2"
                style={{ transform: ORBIT_CARDS.keywords.base }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-secondary">
                    Keywords
                  </span>
                  <span className="font-mono text-xs font-medium text-on-surface tabular-nums">
                    18 / 19
                  </span>
                </div>
                <div className="flex items-end gap-1.5 h-8 pt-1" aria-hidden="true">
                  <span className="flex-1 h-4 rounded-sm bg-secondary/40" />
                  <span className="flex-1 h-6 rounded-sm bg-secondary/60" />
                  <span className="flex-1 h-5 rounded-sm bg-secondary/50" />
                  <span className="flex-1 h-7 rounded-sm bg-secondary/80" />
                  <span className="flex-1 h-8 rounded-sm bg-secondary" />
                </div>
              </div>

              {/* Card 5 (Bottom-Right Quadrant): Print & Export Telemetry */}
              <div
                data-orbit-depth={ORBIT_CARDS.export.depth}
                data-orbit-phase={ORBIT_CARDS.export.phase}
                data-base-transform={ORBIT_CARDS.export.base}
                className="hero-orbit-card lg:absolute lg:bottom-4 lg:right-2 lg:w-56 p-4 rounded-md bg-surface-container/90 backdrop-blur-md border border-outline-variant hover:border-primary/60 shadow-xl flex flex-col gap-2"
                style={{ transform: ORBIT_CARDS.export.base }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-on-surface-variant">
                    Export
                  </span>
                  <span className="font-mono text-xs font-medium text-success">
                    Ready
                  </span>
                </div>
                <span className="font-mono text-base font-semibold text-on-surface">
                  A4 · 300 DPI
                </span>
                <span className="font-label text-xs text-on-surface-variant">
                  Zero formatting drift
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
