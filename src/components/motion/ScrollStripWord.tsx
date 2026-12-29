'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ScrollStripWordProps {
  word: string;
  strips?: number;
  className?: string;
}

/**
 * `bta-draft-3` Proposal 02 · Despre Note 03:
 * Giant display word (`MISIUNE`) split into 20 vertical overflow-masked strips whose inner
 * letter slices rise smoothly from below (`translateY(100% -> 0)`) scrubbed directly by scroll,
 * staggered across strip indices (`index * 0.025`). Static under `prefers-reduced-motion`.
 */
export function ScrollStripWord({
  word,
  strips = 20,
  className = '',
}: ScrollStripWordProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const innerRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      innerRefs.current.forEach((n) => {
        if (n) n.style.transform = 'translate3d(0, 0%, 0)';
      });
      return;
    }

    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      end: 'top 30%',
      scrub: 0.25,
      onUpdate: (self) => {
        const p = self.progress;
        for (let i = 0; i < strips; i++) {
          const node = innerRefs.current[i];
          if (!node) continue;
          const local = Math.max(0, Math.min(1, (p - i * 0.022) / 0.56));
          const eased = 1 - Math.pow(1 - local, 3);
          const y = (1 - eased) * 105;
          node.style.transform = `translate3d(0, ${y.toFixed(2)}%, 0)`;
        }
      },
    });

    return () => st.kill();
  }, [strips]);

  return (
    <div
      ref={containerRef}
      aria-label={word}
      className={`relative inline-block max-w-full select-none ${className}`}
    >
      <span className="sr-only">{word}</span>
      {/* Invisible ghost reserves exact dimensions */}
      <span aria-hidden="true" className="invisible block whitespace-nowrap">
        {word}
      </span>

      {/* 20 scrubbed vertical strips */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex">
        {Array.from({ length: strips }).map((_, i) => {
          const leftPct = (i / strips) * 100;
          const widthPct = 100 / strips;
          return (
            <span
              key={i}
              style={{ width: `${widthPct}%` }}
              className="relative block h-full overflow-hidden"
            >
              <span
                ref={(node) => {
                  innerRefs.current[i] = node;
                }}
                style={{
                  left: `${-leftPct * (strips / 100) * 100}%`,
                  width: `${strips * 100}%`,
                  transform: 'translate3d(0, 105%, 0)',
                }}
                className="absolute top-0 block whitespace-nowrap will-change-transform"
              >
                {word}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
