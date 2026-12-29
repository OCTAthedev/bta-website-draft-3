'use client';

import { useEffect, useRef } from 'react';

/**
 * `bta-draft-3` Proposal 02 · Despre Live bg · Topography (Note 01):
 * - Canvas 2D animated elevation contour lines (`z += 0.02/s`) over Navy `#05193B`.
 * - Every 5th contour line renders in crisp Lime `#c6f432`.
 * - Lines within `160px` of cursor bend smoothly away from pointer.
 * - Automatically pauses when offscreen; renders clean static contour map under `prefers-reduced-motion`.
 */
export function TopographyCanvas() {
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
    let z = 0.8;
    let ptrX = -9999;
    let ptrY = -9999;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width));
      const h = Math.max(320, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (timeZ: number) => {
      const w = canvas.clientWidth || 1440;
      const h = canvas.clientHeight || 680;
      ctx.clearRect(0, 0, w, h);

      const lineCount = 24;
      const cols = 72;
      const stepX = w / (cols - 1);

      for (let i = 0; i < lineCount; i++) {
        const baseY = ((i + 0.5) / lineCount) * h;
        const isLime = i % 5 === 2;

        ctx.beginPath();
        ctx.lineWidth = isLime ? 1.35 : 1;
        ctx.strokeStyle = isLime
          ? 'rgba(198, 244, 50, 0.28)'
          : 'rgba(243, 230, 196, 0.085)';

        for (let c = 0; c < cols; c++) {
          const x = c * stepX;
          const nx = x * 0.0028;
          const ny = baseY * 0.0042;

          // Smooth multi-harmonic simplex-like topographic elevation displacement
          const wave =
            Math.sin(nx * 2.1 + timeZ * 1.4 + ny * 1.6) * 26 +
            Math.cos(nx * 4.3 - timeZ * 1.1 - ny * 2.4) * 14 +
            Math.sin((nx + ny) * 3.2 + timeZ * 1.9) * 10;

          let px = x;
          let py = baseY + wave;

          // Bend lines cleanly away within 160px of cursor
          const dx = px - ptrX;
          const dy = py - ptrY;
          const dist = Math.hypot(dx, dy);
          if (dist < 160 && dist > 0.01) {
            const push = (1 - dist / 160) * (1 - dist / 160) * 38;
            px += (dx / dist) * push * 0.45;
            py += (dy / dist) * push;
          }

          if (c === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    };

    resize();
    draw(z);

    const ro = new ResizeObserver(() => {
      resize();
      draw(z);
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
      const dt = Math.min((now - last) / 1000, 0.06);
      last = now;
      z += dt * 0.22;
      draw(z);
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
