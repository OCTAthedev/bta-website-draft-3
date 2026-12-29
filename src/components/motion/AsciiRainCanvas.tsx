'use client';

import { useEffect, useRef } from 'react';

const RAIN_GLYPHS = ['0', '1', ';', '{', '}', '>', '_', 'B', 'T', 'A', '/', '='];

interface ColumnDrop {
  row: number;
  speed: number; // 4..12 rows/sec
  trail: number;
  seed: number;
}

/**
 * `bta-draft-3` Proposal 05 · Contact Live bg · ASCII Rain (Note 01):
 * - Canvas 2D falling columns of code glyphs (`0 1 ; { } > _ B T A`) at `4–12 rows/s`.
 * - Leading head glyph glows `#EFFFC2`; trail fades down in Lime `#C6F432`.
 * - Brighter on the right behind the Live Terminal, faded smoothly near the left headline
 *   so text remains crisp and effortless to read!
 * - Pauses offscreen; static frozen frame under `prefers-reduced-motion: reduce`.
 */
export function AsciiRainCanvas() {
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
    let h = 640;
    const colW = 20;
    const rowH = 18;
    let cols = 72;
    let rows = 36;
    let drops: ColumnDrop[] = [];

    const setup = () => {
      const rect = wrap.getBoundingClientRect();
      w = Math.max(320, Math.round(rect.width));
      h = Math.max(360, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(w / colW);
      rows = Math.ceil(h / rowH);
      let s = 9187;
      const rand = () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      };

      drops = Array.from({ length: cols }, (_, c) => ({
        row: rand() * (rows + 14) - 8,
        speed: 4 + rand() * 8, // 4..12 rows/s
        trail: 8 + Math.floor(rand() * 11),
        seed: c * 31 + Math.floor(rand() * 100),
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.font = '600 13px var(--font-mono), "Fira Code", monospace';
      ctx.textBaseline = 'top';
      ctx.textAlign = 'center';

      for (let c = 0; c < drops.length; c++) {
        const drop = drops[c];
        const x = c * colW + colW * 0.5;
        const xNorm = x / Math.max(1, w);

        // Faded near left headline (~0.18), brighter on right behind terminal (~0.92)
        const sideMask = 0.16 + Math.pow(Math.max(0, Math.min(1, xNorm)), 1.35) * 0.78;
        const headRow = Math.floor(drop.row);

        for (let k = 0; k < drop.trail; k++) {
          const r = headRow - k;
          if (r < 0 || r >= rows) continue;

          const glyphIdx = Math.abs((drop.seed + r * 7 + c * 3) % RAIN_GLYPHS.length);
          const ch = RAIN_GLYPHS[glyphIdx];
          const fade = Math.max(0, 1 - k / drop.trail);

          if (k === 0) {
            ctx.fillStyle = `rgba(239, 255, 194, ${(0.88 * sideMask).toFixed(3)})`;
          } else {
            ctx.fillStyle = `rgba(198, 244, 50, ${(fade * fade * 0.52 * sideMask).toFixed(3)})`;
          }

          ctx.fillText(ch, x, r * rowH);
        }
      }
    };

    setup();
    draw();

    const ro = new ResizeObserver(() => {
      setup();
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

    let rafId = 0;
    let last = performance.now();
    const FRAME_MS = 1000 / 24;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (reduced || !visible || document.hidden) return;
      if (now - last < FRAME_MS) return;
      const dt = Math.min((now - last) / 1000, 0.08);
      last = now;

      for (let i = 0; i < drops.length; i++) {
        drops[i].row += drops[i].speed * dt;
        if (drops[i].row - drops[i].trail > rows + 2) {
          drops[i].row = -Math.random() * 8;
          drops[i].seed = Math.floor(Math.random() * 999);
        }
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
    };
  }, []);

  return (
    <div ref={wrapRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
