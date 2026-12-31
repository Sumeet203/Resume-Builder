"use client";

import { useEffect, useRef } from "react";

export default function Auth3DStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let animId = 0;
    let targetX = 0;
    let targetY = 0;
    let offsetX = 0;
    let offsetY = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const onPointerMove = (e: PointerEvent) => {
      targetX = (e.clientX / (window.innerWidth || 1) - 0.5) * 36;
      targetY = (e.clientY / (window.innerHeight || 1) - 0.5) * 24;
    };
    window.addEventListener("pointermove", onPointerMove);

    // Neural constellation nodes
    const nodes = Array.from({ length: 26 }, (_, i) => ({
      rx: (Math.random() - 0.5) * 0.92,
      ry: (Math.random() - 0.5) * 0.88,
      depth: 0.5 + Math.random() * 0.7,
      color: i % 2 === 0 ? "#8B5CF6" : "#38BDF8",
      size: 3 + (i % 3),
    }));

    // Ambient AI particles
    const particles = Array.from({ length: 70 }, () => ({
      rx: (Math.random() - 0.5) * 0.98,
      ry: (Math.random() - 0.5) * 0.96,
      r: Math.random() * 1.6 + 0.6,
      depth: 0.3 + Math.random() * 0.6,
    }));

    // Peripheral floating resume cards
    const docSpecs = [
      { rx: -0.34, ry: -0.22, rot: -0.08, s: 1.0, accent: "#8B5CF6", phase: 0 },
      { rx: 0.34, ry: 0.2, rot: 0.06, s: 1.05, accent: "#38BDF8", phase: 1.4 },
      { rx: -0.32, ry: 0.26, rot: 0.1, s: 0.85, accent: "#8B5CF6", phase: 2.8 },
      { rx: 0.33, ry: -0.24, rot: -0.06, s: 0.9, accent: "#38BDF8", phase: 4.2 },
    ];

    const draw = (time: number) => {
      const t = prefersReducedMotion ? 0 : time * 0.001;
      const w = window.innerWidth || 1280;
      const h = window.innerHeight || 900;
      const cx = w / 2;
      const cy = h / 2;

      // Pointer response remains available; reduced motion only freezes ambient motion.
      offsetX += (targetX - offsetX) * 0.05;
      offsetY += (targetY - offsetY) * 0.05;

      ctx.clearRect(0, 0, w, h);

      // Ambient violet & sky glows
      const g1 = ctx.createRadialGradient(w * 0.2, h * 0.25, 10, w * 0.2, h * 0.25, 420);
      g1.addColorStop(0, "rgba(139, 92, 246, 0.16)");
      g1.addColorStop(1, "rgba(8, 11, 20, 0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      const g2 = ctx.createRadialGradient(w * 0.8, h * 0.75, 10, w * 0.8, h * 0.75, 420);
      g2.addColorStop(0, "rgba(56, 189, 248, 0.14)");
      g2.addColorStop(1, "rgba(8, 11, 20, 0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);

      // Ambient particles
      particles.forEach((p) => {
        const px = cx + p.rx * w + offsetX * p.depth;
        const py = cy + p.ry * h + offsetY * p.depth;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(139, 92, 246, 0.45)";
        ctx.fill();
      });

      // Constellation lines & nodes
      const computedNodes = nodes.map((n) => ({
        x: cx + n.rx * w + offsetX * n.depth,
        y: cy + n.ry * h + offsetY * n.depth,
        color: n.color,
        size: n.size,
      }));

      ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
      ctx.lineWidth = 1;
      for (let i = 0; i < computedNodes.length; i++) {
        for (let j = i + 1; j < computedNodes.length; j++) {
          const dx = computedNodes[i].x - computedNodes[j].x;
          const dy = computedNodes[i].y - computedNodes[j].y;
          if (dx * dx + dy * dy < 240 * 240) {
            ctx.beginPath();
            ctx.moveTo(computedNodes[i].x, computedNodes[i].y);
            ctx.lineTo(computedNodes[j].x, computedNodes[j].y);
            ctx.stroke();
          }
        }
      }

      computedNodes.forEach((n, idx) => {
        ctx.save();
        ctx.translate(n.x, n.y);
        ctx.rotate(t * 0.5 + idx);
        ctx.fillStyle = n.color;
        ctx.fillRect(-n.size / 2, -n.size / 2, n.size, n.size);
        ctx.restore();
      });

      // Peripheral floating 3D-styled resume cards (hidden on narrow mobile screens)
      if (w >= 768) {
        docSpecs.forEach((d, idx) => {
          const bob = prefersReducedMotion ? 0 : Math.sin(t * (0.7 + idx * 0.15) + d.phase) * 10;
          const dx = cx + d.rx * w + offsetX * 0.9;
          const dy = cy + d.ry * h + bob + offsetY * 0.9;
          const cw = 132 * d.s;
          const ch = 176 * d.s;

          ctx.save();
          ctx.translate(dx, dy);
          ctx.rotate(d.rot);

          ctx.fillStyle = "rgba(16, 22, 37, 0.88)";
          ctx.strokeStyle = d.accent;
          ctx.globalAlpha = 0.72;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(-cw / 2, -ch / 2, cw, ch, 6);
          ctx.fill();
          ctx.stroke();

          ctx.globalAlpha = 0.85;
          ctx.fillStyle = d.accent;
          ctx.fillRect(-cw / 2 + 14, -ch / 2 + 18, cw * 0.5, 8);
          ctx.fillStyle = "#414657";
          ctx.fillRect(-cw / 2 + 14, -ch / 2 + 34, cw * 0.72, 4);
          ctx.fillRect(-cw / 2 + 14, -ch / 2 + 44, cw * 0.62, 4);

          ctx.fillStyle = d.accent;
          ctx.fillRect(-cw / 2 + 14, -ch / 2 + 64, cw * 0.38, 6);
          ctx.fillStyle = "#414657";
          ctx.fillRect(-cw / 2 + 14, -ch / 2 + 78, cw * 0.72, 4);
          ctx.fillRect(-cw / 2 + 14, -ch / 2 + 88, cw * 0.68, 4);
          ctx.fillRect(-cw / 2 + 14, -ch / 2 + 98, cw * 0.54, 4);

          ctx.restore();
        });
      }

      // Continue drawing so pointer changes render in reduced-motion mode.
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        aria-hidden="true"
      />
    </div>
  );
}
