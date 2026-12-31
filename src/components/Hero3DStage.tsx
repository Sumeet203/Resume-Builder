"use client";

import { useEffect, useRef } from "react";
import { Sparkles } from "lucide-react";

export default function Hero3DStage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let animId = 0;
    let targetX = 0;
    let targetY = 0;
    let scrollYOffset = 0;
    let rotX = 0;
    let rotY = 0;

    const particles = Array.from({ length: 48 }, () => ({
      x: (Math.random() - 0.5) * 440,
      y: (Math.random() - 0.5) * 380,
      z: (Math.random() - 0.5) * 200,
      r: Math.random() * 1.8 + 0.8,
    }));

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.45;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.3;
    };

    const onScroll = () => {
      scrollYOffset = Math.min(1.2, window.scrollY / 500) * 0.35;
    };

    container.addEventListener("pointermove", onPointerMove);
    window.addEventListener("scroll", onScroll, { passive: true });

    const project = (
      x: number,
      y: number,
      z: number,
      cx: number,
      cy: number
    ) => {
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const x1 = x * cosY - z * sinY;
      const z1 = z * cosY + x * sinY;
      const y1 = y * cosX - z1 * sinX;
      const z2 = z1 * cosX + y * sinX;

      const scale = 420 / (420 + z2);
      return {
        x: cx + x1 * scale,
        y: cy + y1 * scale,
        scale,
      };
    };

    const draw = (time: number) => {
      const t = prefersReducedMotion ? 0 : time * 0.001;
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 520;
      const cx = w / 2;
      const cy = h / 2;

      // Keep pointer & scroll interaction available even when ambient animation is reduced.
      rotY += (targetX + scrollYOffset - rotY) * 0.06;
      rotX += (targetY - scrollYOffset * 0.4 - rotX) * 0.06;

      ctx.clearRect(0, 0, w, h);

      // Ambient radial glows
      const violetGlow = ctx.createRadialGradient(
        cx - 80,
        cy - 70,
        10,
        cx - 80,
        cy - 70,
        240
      );
      violetGlow.addColorStop(0, "rgba(139, 92, 246, 0.22)");
      violetGlow.addColorStop(1, "rgba(139, 92, 246, 0)");
      ctx.fillStyle = violetGlow;
      ctx.fillRect(0, 0, w, h);

      const skyGlow = ctx.createRadialGradient(
        cx + 90,
        cy + 70,
        10,
        cx + 90,
        cy + 70,
        220
      );
      skyGlow.addColorStop(0, "rgba(56, 189, 248, 0.16)");
      skyGlow.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = skyGlow;
      ctx.fillRect(0, 0, w, h);

      // Particle field
      particles.forEach((p) => {
        const pt = project(
          p.x * Math.cos(t * 0.04) - p.z * Math.sin(t * 0.04),
          p.y,
          p.z * Math.cos(t * 0.04) + p.x * Math.sin(t * 0.04),
          cx,
          cy
        );
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, p.r * pt.scale, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(56, 189, 248, 0.55)";
        ctx.fill();
      });

      const floatY = prefersReducedMotion ? 0 : Math.sin(t * 1.2) * 8;
      const docCenter = project(0, floatY, 0, cx, cy);

      ctx.save();
      ctx.translate(docCenter.x, docCenter.y);
      ctx.rotate(-0.03 + rotY * 0.12);
      const dw = 190 * docCenter.scale;
      const dh = 252 * docCenter.scale;

      // Shadow
      ctx.fillStyle = "rgba(8, 11, 20, 0.6)";
      ctx.fillRect(-dw / 2 + 10, -dh / 2 + 14, dw, dh);

      // Main white resume sheet
      ctx.fillStyle = "#F8FAFC";
      ctx.strokeStyle = "#8B5CF6";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-dw / 2, -dh / 2, dw, dh, 8);
      ctx.fill();
      ctx.stroke();

      // Resume content bars
      const bars = [
        { x: -72, y: -96, w: 96, h: 12, color: "#8B5CF6" },
        { x: -72, y: -74, w: 140, h: 6, color: "#94A3B8" },
        { x: -72, y: -62, w: 118, h: 6, color: "#94A3B8" },
        { x: -72, y: -34, w: 68, h: 8, color: "#38BDF8" },
        { x: -72, y: -16, w: 140, h: 5, color: "#CBD5E1" },
        { x: -72, y: -4, w: 132, h: 5, color: "#CBD5E1" },
        { x: -72, y: 8, w: 110, h: 5, color: "#CBD5E1" },
        { x: -72, y: 36, w: 76, h: 8, color: "#8B5CF6" },
        { x: -72, y: 54, w: 136, h: 5, color: "#CBD5E1" },
        { x: -72, y: 66, w: 120, h: 5, color: "#CBD5E1" },
        { x: -72, y: 78, w: 92, h: 5, color: "#CBD5E1" },
      ];

      bars.forEach((b) => {
        ctx.fillStyle = b.color;
        ctx.fillRect(
          b.x * docCenter.scale,
          b.y * docCenter.scale,
          b.w * docCenter.scale,
          b.h * docCenter.scale
        );
      });
      ctx.restore();

      // Secondary floating AI card
      const aiFloatY = prefersReducedMotion ? -64 : -64 + Math.cos(t * 1.4) * 9;
      const aiPt = project(112, aiFloatY, 55, cx, cy);
      ctx.save();
      ctx.translate(aiPt.x, aiPt.y);
      ctx.rotate(0.06 + rotY * 0.15);
      const aw = 104 * aiPt.scale;
      const ah = 62 * aiPt.scale;
      ctx.fillStyle = "#101625";
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(-aw / 2, -ah / 2, aw, ah, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#38BDF8";
      ctx.fillRect(-aw / 2 + 12, -ah / 2 + 14, aw * 0.45, 6);
      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(-aw / 2 + 12, -ah / 2 + 28, aw * 0.72, 4);
      ctx.fillRect(-aw / 2 + 12, -ah / 2 + 38, aw * 0.56, 4);
      ctx.restore();

      // Orbiting AI Core Octahedron
      const corePt = project(-115, 65, 55, cx, cy);
      ctx.save();
      ctx.translate(corePt.x, corePt.y);
      const r = 24 * corePt.scale;
      const spin = prefersReducedMotion ? 0.5 : t * 0.8;
      const pts = [
        { x: Math.cos(spin) * r, y: 0 },
        { x: 0, y: -r * 1.2 },
        { x: -Math.cos(spin) * r, y: 0 },
        { x: 0, y: r * 1.2 },
      ];
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      pts.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
      ctx.closePath();
      ctx.fillStyle = "rgba(139, 92, 246, 0.85)";
      ctx.strokeStyle = "#E9DDFF";
      ctx.lineWidth = 1.2;
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Continue drawing so pointer changes render in reduced-motion mode.
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      container.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      id="hero-3d-stage"
      className="relative w-full h-[440px] lg:h-[520px] rounded-lg bg-surface-container border border-outline-variant overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block"
        aria-label="Interactive 3D visualization of AI-powered resume creation"
      />

      {/* Floating Skill Tags & AI Assistant Overlay */}
      <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface/85 backdrop-blur-md border border-outline-variant">
        <Sparkles className="w-4 h-4 text-primary" aria-hidden="true" />
        <span className="font-mono text-[13px] font-medium text-on-surface">
          Gemini AI: Summary Ready
        </span>
      </div>

      <div className="pointer-events-none absolute top-4 right-4 flex items-center gap-1 px-3 py-1.5 rounded-full bg-surface/85 backdrop-blur-md border border-outline-variant">
        <span className="font-mono text-[13px] font-medium text-secondary tabular-nums">
          ATS 92/100
        </span>
      </div>

      <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 p-4 rounded-md bg-surface/85 backdrop-blur-md border border-outline-variant">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-xs font-medium">
            TypeScript
          </span>
          <span className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-xs font-medium">
            React 19
          </span>
          <span className="px-2.5 py-1 rounded-full bg-surface-container-high border border-outline-variant text-on-surface-variant font-label text-xs font-medium">
            System Design
          </span>
        </div>
        <span className="font-label text-xs font-medium text-on-surface-variant">
          Move cursor to orbit 3D stage
        </span>
      </div>
    </div>
  );
}
