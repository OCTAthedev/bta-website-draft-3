'use client';

import { useEffect, useRef } from 'react';

interface NodePt {
  x: number;
  y: number;
  vx: number;
  vy: number;
  isMentor: boolean;
  r: number;
}

/**
 * `bta-draft-3` Proposal 03 · Mentori Live bg · Constellation (Note 01):
 * - Canvas 2D drifting network of nodes (`~6px/s`, `30fps`, pauses offscreen, static on reduced motion).
 * - Nodes within `130px` connect with line opacity scaled by proximity.
 * - Lime nodes represent mentors; hovering near a node brightens its connected edges!
 */
export function ConstellationCanvas() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visible = true;
    let w = 1440;
    let h = 560;
    let ptrX = -9999;
    let ptrY = -9999;
    const nodes: NodePt[] = [];

    const seedNodes = (width: number, height: number) => {
      nodes.length = 0;
      const count = Math.max(28, Math.min(62, Math.floor((width * height) / 14500)));
      let s = 4219;
      const rand = () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      };

      for (let i = 0; i < count; i++) {
        const ang = rand() * Math.PI * 2;
        const speed = 4 + rand() * 4.5; // ~6px/s average drift
        const isMentor = i % 4 === 0;
        nodes.push({
          x: rand() * width,
          y: rand() * height,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          isMentor,
          r: isMentor ? 3.2 : 1.9,
        });
      }
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      w = Math.max(320, Math.round(rect.width));
      h = Math.max(300, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedNodes(w, h);
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      // Draw proximity links (within 130px)
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const aHover = Math.hypot(a.x - ptrX, a.y - ptrY) < 150;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d > 130) continue;

          const bHover = Math.hypot(b.x - ptrX, b.y - ptrY) < 150;
          const proximity = 1 - d / 130;
          const boosted = aHover || bHover;
          const isLimeLink = a.isMentor || b.isMentor;

          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.lineWidth = boosted ? 1.4 : 0.9;

          if (boosted) {
            ctx.strokeStyle = isLimeLink
              ? `rgba(198, 244, 50, ${(0.28 + proximity * 0.52).toFixed(3)})`
              : `rgba(243, 230, 196, ${(0.22 + proximity * 0.4).toFixed(3)})`;
          } else {
            ctx.strokeStyle = isLimeLink
              ? `rgba(198, 244, 50, ${(proximity * 0.2).toFixed(3)})`
              : `rgba(243, 230, 196, ${(proximity * 0.13).toFixed(3)})`;
          }
          ctx.stroke();
        }
      }

      // Draw nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const nearPtr = Math.hypot(n.x - ptrX, n.y - ptrY) < 150;

        if (n.isMentor) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, nearPtr ? 10 : 6.5, 0, Math.PI * 2);
          ctx.fillStyle = nearPtr
            ? 'rgba(198, 244, 50, 0.24)'
            : 'rgba(198, 244, 50, 0.1)';
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, nearPtr ? n.r * 1.45 : n.r, 0, Math.PI * 2);
        ctx.fillStyle = n.isMentor
          ? '#c6f432'
          : nearPtr
            ? 'rgba(243, 230, 196, 0.95)'
            : 'rgba(243, 230, 196, 0.45)';
        ctx.fill();
      }
    };

    resize();
    draw();

    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.01 }
    );
    io.observe(wrap);

    const onMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      ptrX = e.clientX - rect.left;
      ptrY = e.clientY - rect.top;
    };
    const onLeave = () => {
      ptrX = -9999;
      ptrY = -9999;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    wrap.addEventListener('pointerleave', onLeave);

    let rafId = 0;
    let last = performance.now();
    const FRAME_MS = 1000 / 30;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (reduced || !visible || document.hidden) return;
      if (now - last < FRAME_MS) return;
      const dt = Math.min((now - last) / 1000, 0.08);
      last = now;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        if (n.x < 10 || n.x > w - 10) n.vx *= -1;
        if (n.y < 10 || n.y > h - 10) n.vy *= -1;
      }
      draw();
    };

    if (!reduced) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div ref={wrapRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
