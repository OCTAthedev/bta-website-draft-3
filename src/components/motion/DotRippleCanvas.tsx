'use client';

import { useEffect, useRef } from 'react';

interface Ripple {
  x: number;
  y: number;
  born: number;
}

/**
 * `bta-draft-3` Proposal 04 · Echipă Live bg · Dot-Grid Ripple (Note 01):
 * - Canvas 2D `28px` dot grid.
 * - Circular ripple rings expand at `180px/s` (`38px` crest width) from cursor movement/clicks
 *   or random idle points every `3s`.
 * - Dots caught on a wave crest grow (`2px -> 5.5px`) and flash bright Lime `#c6f432`.
 * - Pauses offscreen; static clean dot grid under `prefers-reduced-motion: reduce`.
 */
export function DotRippleCanvas() {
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
    let h = 520;
    const ripples: Ripple[] = [];
    let lastMoveRipple = 0;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      w = Math.max(320, Math.round(rect.width));
      h = Math.max(280, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnRipple = (x: number, y: number) => {
      ripples.push({ x, y, born: performance.now() });
      if (ripples.length > 7) ripples.shift();
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, w, h);

      // Remove faded ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        if (now - ripples[i].born > 4500) ripples.splice(i, 1);
      }

      const spacing = 28;
      const offsetX = (w % spacing) * 0.5;
      const offsetY = (h % spacing) * 0.5;

      for (let y = offsetY; y < h; y += spacing) {
        for (let x = offsetX; x < w; x += spacing) {
          let energy = 0;

          if (!reduced) {
            for (let k = 0; k < ripples.length; k++) {
              const rp = ripples[k];
              const ageSec = (now - rp.born) / 1000;
              const ringR = ageSec * 180; // 180px/s expansion
              const dist = Math.hypot(x - rp.x, y - rp.y);
              const delta = Math.abs(dist - ringR);
              if (delta < 38) {
                const crest = Math.cos((delta / 38) * Math.PI * 0.5);
                const fade = Math.max(0, 1 - ageSec / 3.8);
                energy = Math.max(energy, crest * crest * fade);
              }
            }
          }

          const radius = 1.4 + energy * 3.1;
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);

          if (energy > 0.08) {
            const rCol = Math.round(243 + (198 - 243) * energy);
            const gCol = Math.round(230 + (244 - 230) * energy);
            const bCol = Math.round(196 + (50 - 196) * energy);
            ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${(0.18 + energy * 0.78).toFixed(3)})`;
          } else {
            ctx.fillStyle = 'rgba(243, 230, 196, 0.14)';
          }
          ctx.fill();
        }
      }
    };

    resize();
    if (!reduced) {
      spawnRipple(w * 0.68, h * 0.48);
    }
    draw(performance.now());

    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now());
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
      if (reduced) return;
      const now = performance.now();
      if (now - lastMoveRipple < 420) return;
      const rect = wrap.getBoundingClientRect();
      if (e.clientY < rect.top || e.clientY > rect.bottom) return;
      lastMoveRipple = now;
      spawnRipple(e.clientX - rect.left, e.clientY - rect.top);
    };

    const onDown = (e: PointerEvent) => {
      if (reduced) return;
      const rect = wrap.getBoundingClientRect();
      if (e.clientY < rect.top || e.clientY > rect.bottom) return;
      spawnRipple(e.clientX - rect.left, e.clientY - rect.top);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });

    const idleInterval = window.setInterval(() => {
      if (reduced || !visible || document.hidden) return;
      spawnRipple(w * (0.18 + Math.random() * 0.68), h * (0.2 + Math.random() * 0.62));
    }, 3000);

    let rafId = 0;
    let lastFrame = performance.now();
    const FRAME_MS = 1000 / 30;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (reduced || !visible || document.hidden) return;
      if (now - lastFrame < FRAME_MS) return;
      lastFrame = now;
      draw(now);
    };

    if (!reduced) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.clearInterval(idleInterval);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
    };
  }, []);

  return (
    <div ref={wrapRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
