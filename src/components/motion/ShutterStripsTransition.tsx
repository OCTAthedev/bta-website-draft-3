'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ShutterStripsTransitionProps {
  fromColor: string;
  toColor: string;
  accentColor?: string;
}

const SLAT_COUNT = 24;

/**
 * `bta-draft-3` Proposal 02 · Despre Note 04 — Shutter-Strip Transition (replaces X tapes):
 * 24 vertical slats rising staggered (`scaleY` scrubbed by scroll, offset by `i * 0.02`)
 * like architectural blinds opening cleanly from `fromColor` into `toColor`.
 */
export function ShutterStripsTransition({
  fromColor,
  toColor,
  accentColor = '#C6FE33',
}: ShutterStripsTransitionProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const slatsRef = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      slatsRef.current.forEach((s) => {
        if (s) s.style.transform = 'scaleY(1)';
      });
      return;
    }

    const st = ScrollTrigger.create({
      trigger: wrap,
      start: 'top 94%',
      end: 'bottom 28%',
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        for (let i = 0; i < SLAT_COUNT; i++) {
          const el = slatsRef.current[i];
          if (!el) continue;
          const local = Math.max(0, Math.min(1, (p - i * 0.018) / 0.56));
          el.style.transform = `scaleY(${local.toFixed(4)})`;
        }
      },
    });

    return () => st.kill();
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      style={{ backgroundColor: fromColor }}
      className="relative z-20 flex h-16 w-full overflow-hidden sm:h-24"
    >
      {Array.from({ length: SLAT_COUNT }).map((_, i) => (
        <span
          key={i}
          ref={(el) => {
            slatsRef.current[i] = el;
          }}
          style={{
            backgroundColor: toColor,
            transform: 'scaleY(0)',
            transformOrigin: 'bottom center',
            borderTop: i % 6 === 2 ? `2px solid ${accentColor}` : 'none',
          }}
          className="h-full flex-1 will-change-transform"
        />
      ))}
    </div>
  );
}
