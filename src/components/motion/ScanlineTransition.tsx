'use client';

import { useEffect, useRef, useState } from 'react';

const BAR_HEIGHTS = [2, 3, 5, 7, 10, 14, 18] as const;

/**
 * `bta-draft-3` Proposal 05 · Contact Note 04 — CRT Scanline Transition:
 * Progressive-thickness horizontal bars stepping from Dark `#121212` into Cream `#FFF7DC`,
 * with a bright Lime scanline sweeping once (`translateY 0 -> 100%`, `600ms ease-out`)
 * when 50% visible (static under `prefers-reduced-motion: reduce`).
 */
export function ScanlineTransition() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [swept, setSwept] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setSwept(true);
          io.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="relative z-20 flex w-full flex-col gap-1.5 overflow-hidden bg-[#121212] py-1"
    >
      {BAR_HEIGHTS.map((h, i) => (
        <div
          key={i}
          style={{ height: `${h}px` }}
          className="w-full bg-cream"
        />
      ))}

      {/* Single bright Lime CRT scanline sweep */}
      <div
        style={{
          transform: swept ? 'translate3d(0, 110%, 0)' : 'translate3d(0, -10%, 0)',
          opacity: swept ? 0 : 0.95,
          transition: 'transform 600ms var(--bta-ease-out), opacity 600ms ease-out',
        }}
        className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-lime shadow-[0_0_24px_4px_#c6fe33]"
      />
    </div>
  );
}
