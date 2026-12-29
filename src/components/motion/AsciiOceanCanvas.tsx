'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

const ROW_COLORS = [
  '#c6f432',
  '#c1ef31',
  '#bce930',
  '#b3df2e',
  '#a9d42c',
  '#a0ca2a',
  '#96bf28',
  '#8db526',
  '#83aa24',
  '#7aa022',
  '#70951f',
  '#678b1d',
  '#5d801b',
  '#547619',
  '#4a6b17',
  '#416115',
  '#375613',
  '#2e4c11',
  '#294610',
  '#24410f',
] as const;

const COLS = 184;
const ROWS = 20;

interface SplashRipple {
  x: number; // 0..1 normalized horizontal position
  born: number;
  strength: number;
}

/**
 * `bta-draft-3` Footer · ASCII Ocean (`10:59`, Acasă Note 13):
 * - 184×20 character live sum-of-sines ASCII ocean rendered at 30fps on Canvas 2D.
 * - Lime crest spray (` .°*`), rolling wave glyphs (`_-~≈=`), deep water (`=-: .`)
 *   fading across 20 exact green rows (`#c6f432` -> `#24410f`).
 * - Cursor movement spawns ripples; listens to `bta-ocean-splash` CustomEvent from Waterfall Stop 07!
 * - Pauses automatically when offscreen via IntersectionObserver; static frame under `prefers-reduced-motion`.
 */
export function AsciiOceanCanvas() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const splashes: SplashRipple[] = [];
    let visible = true;
    let t = 2.4;
    let pointerX = -1;
    let lastPointerEmit = 0;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width));
      const h = 292;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (timeSec: number) => {
      const w = canvas.clientWidth || 1440;
      const h = canvas.clientHeight || 292;
      ctx.clearRect(0, 0, w, h);

      const charW = w / COLS;
      const rowH = h / ROWS;
      const fontSize = Math.max(9.5, Math.min(13.5, charW * 1.62));
      ctx.font = `500 ${fontSize.toFixed(1)}px var(--font-mono), "Fira Code", monospace`;
      ctx.textBaseline = 'top';
      ctx.textAlign = 'center';

      const nowMs = performance.now();
      // Prune expired ripples
      for (let i = splashes.length - 1; i >= 0; i--) {
        if (nowMs - splashes[i].born > 3200) splashes.splice(i, 1);
      }

      // Compute continuous wave surface height per column (in row units, 0 = top, ROWS = bottom)
      const heights = new Float32Array(COLS);
      const energy = new Float32Array(COLS);

      for (let c = 0; c < COLS; c++) {
        const u = c / COLS;
        const w1 = Math.sin(u * 13.5 + timeSec * 1.15) * 2.15;
        const w2 = Math.sin(u * 25.0 - timeSec * 1.65 + 1.4) * 1.25;
        const w3 = Math.cos(u * 42.0 + timeSec * 2.3) * 0.6;
        const swell = Math.sin(u * 6.2 - timeSec * 0.55) * 1.8;

        let rippleSum = 0;
        let rippleEnergy = 0;
        for (let s = 0; s < splashes.length; s++) {
          const sp = splashes[s];
          const age = (nowMs - sp.born) / 1000;
          const dist = Math.abs(u - sp.x);
          const waveFront = age * 0.42;
          const ringDelta = dist - waveFront;
          const env = Math.exp(-ringDelta * ringDelta * 135) * Math.exp(-age * 1.05) * sp.strength;
          const osc = Math.cos(ringDelta * 58 - age * 7);
          rippleSum += osc * env * 3.1;
          rippleEnergy += env;
        }

        if (pointerX >= 0) {
          const pd = Math.abs(u - pointerX);
          if (pd < 0.14) {
            const pEnv = (1 - pd / 0.14) * 1.45;
            rippleSum += Math.sin(pd * 54 - timeSec * 7.5) * pEnv;
            rippleEnergy += pEnv * 0.55;
          }
        }

        heights[c] = 6.2 + w1 + w2 + w3 + swell - rippleSum;
        energy[c] = rippleEnergy;
      }

      for (let r = 0; r < ROWS; r++) {
        ctx.fillStyle = ROW_COLORS[r];
        const y = r * rowH;

        for (let c = 0; c < COLS; c++) {
          const depth = r - heights[c];
          const e = energy[c];
          let ch = ' ';

          if (depth < -2.2) {
            if (e > 0.65 && Math.sin(c * 1.9 + r * 3.1 + timeSec * 8) > 0.62) {
              ch = '°';
            } else if (e > 0.35 && Math.sin(c * 2.7 - timeSec * 6) > 0.88) {
              ch = '.';
            }
          } else if (depth < -0.9) {
            const n = Math.sin(c * 0.9 + timeSec * 3.1) + Math.cos(c * 2.3 - timeSec * 2.4);
            if (n + e * 1.2 > 1.35) ch = '*';
            else if (n + e * 0.9 > 0.85) ch = '°';
            else if (n > 0.45) ch = '.';
          } else if (depth < 0.4) {
            const n = Math.sin(c * 0.65 + timeSec * 2.2);
            if (e > 0.45) ch = '*';
            else if (n > 0.35) ch = '_';
            else if (n > -0.25) ch = '-';
            else ch = '~';
          } else if (depth < 2.8) {
            const n = Math.sin(c * 0.48 - timeSec * 2.6 + r * 0.9);
            if (n > 0.25) ch = '≈';
            else if (n > -0.3) ch = '~';
            else ch = '=';
          } else if (depth < 6.2) {
            const n = Math.sin(c * 0.42 + timeSec * 1.6 + r * 1.3) + Math.cos(c * 0.88 - r);
            if (n > 0.7) ch = '≈';
            else if (n > 0.05) ch = '=';
            else if (n > -0.65) ch = '-';
            else ch = ':';
          } else {
            const n = Math.sin(c * 0.53 + r * 1.7 + timeSec * 0.9) + Math.cos(c * 0.31 - r * 0.8);
            if (r > ROWS - 3) {
              if (n > 0.85) ch = '-';
              else if (n > 0.25) ch = ':';
              else if (n > -0.65) ch = '.';
              else ch = ' ';
            } else {
              if (n > 0.9) ch = '=';
              else if (n > 0.1) ch = '-';
              else if (n > -0.55) ch = ':';
              else if (n > -1.05) ch = '.';
              else ch = ' ';
            }
          }

          if (ch !== ' ') {
            ctx.fillText(ch, (c + 0.5) * charW, y);
          }
        }
      }
    };

    resize();
    drawFrame(t);

    const ro = new ResizeObserver(() => {
      resize();
      drawFrame(t);
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.01 }
    );
    io.observe(wrap);

    const onSplash = (ev: Event) => {
      const detail = (ev as CustomEvent<{ xNorm?: number; strength?: number }>).detail;
      splashes.push({
        x: Math.max(0.1, Math.min(0.9, detail?.xNorm ?? 0.5)),
        born: performance.now(),
        strength: detail?.strength ?? 1.35,
      });
    };
    window.addEventListener('bta-ocean-splash', onSplash);

    const onPointerMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      const x = (e.clientX - rect.left) / Math.max(1, rect.width);
      pointerX = Math.max(0, Math.min(1, x));
      const now = performance.now();
      if (now - lastPointerEmit > 260) {
        lastPointerEmit = now;
        splashes.push({ x: pointerX, born: now, strength: 0.65 });
      }
    };
    const onPointerLeave = () => {
      pointerX = -1;
    };
    wrap.addEventListener('pointermove', onPointerMove, { passive: true });
    wrap.addEventListener('pointerleave', onPointerLeave);

    let rafId = 0;
    let lastFrame = performance.now();
    const FRAME_MS = 1000 / 30; // Exact 30fps cap per bta-draft-3 spec

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      if (reducedMotion || pausedRef.current || !visible || document.hidden) return;
      if (now - lastFrame < FRAME_MS) return;
      const dt = Math.min((now - lastFrame) / 1000, 0.08);
      lastFrame = now;
      t += dt;
      drawFrame(t);
    };

    if (!reducedMotion) {
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('bta-ocean-splash', onSplash);
      wrap.removeEventListener('pointermove', onPointerMove);
      wrap.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      data-waterfall-stop="7"
      className="relative w-full select-none overflow-hidden pt-4"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="block h-[292px] w-full"
      />
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? 'Pornește animația oceanului ASCII' : 'Oprește animația oceanului ASCII'}
        className="absolute bottom-3 right-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-lime/30 bg-[#0d0d0d]/80 px-2.5 py-1 font-mono text-[10px] text-lime/80 backdrop-blur-sm transition-colors hover:border-lime hover:text-lime sm:right-6 md:right-10"
      >
        {paused ? (
          <Play className="h-2.5 w-2.5" aria-hidden="true" />
        ) : (
          <Pause className="h-2.5 w-2.5" aria-hidden="true" />
        )}
        <span>{paused ? 'PLAY ASCII' : 'PAUZĂ ASCII'}</span>
      </button>
    </div>
  );
}
