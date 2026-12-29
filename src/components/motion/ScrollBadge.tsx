'use client';

import { useEffect, useId, useRef } from 'react';
import gsap from 'gsap';
import { ArrowDown } from 'lucide-react';
import { useSceneStore } from '@/store/useSceneStore';

interface ScrollBadgeProps {
  text?: string;
  onClick?: () => void;
  ariaLabel?: string;
  className?: string;
  size?: number;
}

/**
 * Figma Spec 05 (Nodes 3:60, 3:751, 3:102) — Circular Rotating Scroll Badge:
 * - Circular text rotates 360° every 12s continuously; accelerates smoothly while scrolling!
 * - Center down arrow bobs smoothly (`y: -5px <-> +6px`).
 * - Pops in with elastic overshoot (`cubic-bezier(0.45, 1.45, 0.8, 1)`).
 */
export function ScrollBadge({
  text = 'SCROLL PENTRU PROGRAM • EXPLOREAZĂ BTA • ',
  onClick,
  ariaLabel = 'Derulează spre programul Business Tech Academy',
  className = '',
  size = 118,
}: ScrollBadgeProps) {
  const ringRef = useRef<SVGSVGElement | null>(null);
  const pathId = useId();

  useEffect(() => {
    const ring = ringRef.current;
    if (!ring) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let angle = 0;
    let lastTime = performance.now();

    const onTick = () => {
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Base speed: 360deg / 12s = 30 deg/s, boosted smoothly by scroll velocity
      const vel = Math.abs(useSceneStore.getState().scrollVelocity);
      const boost = Math.min(260, vel * 5.2);
      angle = (angle + (30 + boost) * dt) % 360;
      ring.style.transform = `rotate(${angle.toFixed(2)}deg)`;
    };

    gsap.ticker.add(onTick);
    return () => {
      gsap.ticker.remove(onTick);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      data-cursor="pointer"
      style={{ width: size, height: size }}
      className={`group relative grid shrink-0 place-items-center rounded-full border border-cream/25 bg-pureBlack/45 text-cream backdrop-blur-sm transition-colors duration-300 hover:border-lime hover:bg-carbon/80 ${className}`}
    >
      <svg
        ref={ringRef}
        viewBox="0 0 150 150"
        className="h-full w-full will-change-transform"
        aria-hidden="true"
      >
        <defs>
          <path
            id={pathId}
            d="M 75,75 m -54,0 a 54,54 0 1,1 108,0 a 54,54 0 1,1 -108,0"
          />
        </defs>
        <text
          fill="currentColor"
          className="font-mono text-[10.4px] uppercase tracking-[0.17em] transition-colors group-hover:fill-[#C6FE33]"
        >
          <textPath href={`#${pathId}`} startOffset="0%">
            {text}
          </textPath>
        </text>
      </svg>

      <span
        aria-hidden="true"
        className="bta-arrow-bob-down pointer-events-none absolute grid h-9 w-9 place-items-center rounded-full border border-lime/40 bg-lime/10 text-lime transition-colors group-hover:bg-lime group-hover:text-carbon"
      >
        <ArrowDown className="h-4 w-4" />
      </span>
    </button>
  );
}
