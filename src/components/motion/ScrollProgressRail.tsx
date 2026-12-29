'use client';

import { useEffect, useRef } from 'react';
import { useSceneStore } from '@/store/useSceneStore';

/**
 * Top 2px Lime scroll progress rail:
 * Uses Modern Web Guidance CSS Scroll-Driven Animation (`animation-timeline: scroll()`)
 * with automatic compositor transform fallback via Lenis progress.
 */
export function ScrollProgressRail() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const supportsCssScroll =
      typeof CSS !== 'undefined' &&
      CSS.supports('animation-timeline: scroll()');
    if (supportsCssScroll) return;

    return useSceneStore.subscribe((s) => {
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${Math.max(0, Math.min(1, s.scrollProgress))})`;
      }
    });
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] bg-transparent"
    >
      <div
        ref={barRef}
        className="bta-native-scroll-progress h-full w-full origin-left bg-lime"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}
