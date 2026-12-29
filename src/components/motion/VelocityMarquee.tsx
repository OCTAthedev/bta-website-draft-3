'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Pause, Play } from 'lucide-react';
import { useSceneStore } from '@/store/useSceneStore';

interface VelocityMarqueeProps {
  frontItems: string[];
  backItems: string[];
  frontBgClass?: string;
  frontTextClass?: string;
  backBgClass?: string;
  backTextClass?: string;
  surface?: 'carbon' | 'navy' | 'cream' | 'orange';
  className?: string;
}

/**
 * Figma Spec 06 (Nodes 3:5, 3:120, 3:157) — Dual Crossed Velocity-Reactive Marquee:
 * - Two tilted ribbons looping in opposite directions (`40px/s` base speed).
 * - Scroll velocity dynamically modulates BOTH loop speed and band tilt angle via gsap.ticker!
 * - WCAG 2.2.2 Pause/Play toggle + static degradation under `prefers-reduced-motion: reduce`.
 */
export function VelocityMarquee({
  frontItems,
  backItems,
  frontBgClass = 'bg-lime text-carbon',
  frontTextClass = 'text-carbon',
  backBgClass = 'bg-navy text-cream border-y border-cream/15',
  backTextClass = 'text-cream',
  surface = 'carbon',
  className = '',
}: VelocityMarqueeProps) {
  const [paused, setPaused] = useState(false);
  const frontBandRef = useRef<HTMLDivElement | null>(null);
  const backBandRef = useRef<HTMLDivElement | null>(null);
  const frontTrackRef = useRef<HTMLDivElement | null>(null);
  const backTrackRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frontX = 0;
    let backX = -50;
    let smoothVel = 0;
    let lastTime = performance.now();

    const onTick = () => {
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const rawVel = Math.max(-45, Math.min(45, useSceneStore.getState().scrollVelocity));
      smoothVel += (rawVel - smoothVel) * 0.09;

      if (!pausedRef.current) {
        // ~40px/s equivalent percentage drift + scroll-velocity acceleration
        const speedBoost = Math.abs(smoothVel) * 0.14;
        const dir = smoothVel < -2 ? -1 : 1;

        frontX -= (2.4 + speedBoost) * dt * dir;
        if (frontX <= -50) frontX += 50;
        if (frontX > 0) frontX -= 50;

        backX += (1.9 + speedBoost * 0.85) * dt * dir;
        if (backX >= 0) backX -= 50;
        if (backX < -50) backX += 50;
      }

      const dynamicTilt = Math.max(-3.5, Math.min(3.5, smoothVel * 0.085));

      if (frontTrackRef.current) {
        frontTrackRef.current.style.transform = `translate3d(${frontX.toFixed(3)}%, 0, 0)`;
      }
      if (backTrackRef.current) {
        backTrackRef.current.style.transform = `translate3d(${backX.toFixed(3)}%, 0, 0)`;
      }
      if (frontBandRef.current) {
        frontBandRef.current.style.transform = `rotate(${(2.6 + dynamicTilt * 0.65).toFixed(2)}deg)`;
      }
      if (backBandRef.current) {
        backBandRef.current.style.transform = `rotate(${(-2.4 - dynamicTilt * 0.55).toFixed(2)}deg)`;
      }
    };

    gsap.ticker.add(onTick);
    return () => {
      gsap.ticker.remove(onTick);
    };
  }, []);

  const repeatedFront = [...frontItems, ...frontItems, ...frontItems, ...frontItems];
  const repeatedBack = [...backItems, ...backItems, ...backItems, ...backItems];

  return (
    <section
      aria-label="Direcții Business Tech Academy"
      data-header-surface={surface}
      className={`relative z-20 overflow-clip py-16 sm:py-24 ${className}`}
    >
      {/* Back Band — tilted -2.4°, drifts right */}
      <div
        ref={backBandRef}
        aria-hidden="true"
        style={{ transform: 'rotate(-2.4deg)' }}
        className={`-mx-12 py-3.5 shadow-[0_14px_40px_rgba(0,0,0,0.28)] will-change-transform sm:py-4 ${backBgClass}`}
      >
        <div
          ref={backTrackRef}
          className="flex w-max items-center gap-8 whitespace-nowrap will-change-transform"
        >
          {repeatedBack.map((item, idx) => (
            <span key={`b-${idx}`} className="inline-flex items-center gap-8">
              <span
                className={`font-mono text-lg font-medium italic tracking-wide sm:text-2xl ${backTextClass}`}
              >
                {item}
              </span>
              <span className="inline-block h-2.5 w-2.5 rotate-45 bg-lime" />
            </span>
          ))}
        </div>
      </div>

      {/* Front Band — tilted +2.6°, drifts left */}
      <div
        ref={frontBandRef}
        aria-hidden="true"
        style={{ transform: 'rotate(2.6deg)' }}
        className={`relative z-10 -mx-12 -mt-6 py-4 shadow-[0_18px_48px_rgba(0,0,0,0.35)] will-change-transform sm:-mt-8 sm:py-5 ${frontBgClass}`}
      >
        <div
          ref={frontTrackRef}
          className="flex w-max items-center gap-9 whitespace-nowrap will-change-transform"
        >
          {repeatedFront.map((item, idx) => (
            <span key={`f-${idx}`} className="inline-flex items-center gap-9">
              <span
                className={`font-display-bta text-3xl tracking-tight sm:text-5xl ${frontTextClass}`}
              >
                {item}
              </span>
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className={`h-5 w-5 shrink-0 ${frontTextClass}`}
              >
                <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2L12 0Z" />
              </svg>
            </span>
          ))}
        </div>
      </div>

      {/* Accessible screen-reader summary + WCAG 2.2.2 Pause/Play control */}
      <p className="sr-only">{frontItems.join(', ')}</p>
      <div className="mx-auto mt-6 flex max-w-[1440px] justify-end px-4 sm:px-6 md:px-10">
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="inline-flex items-center gap-2 rounded-full border border-cream/25 bg-carbon/80 px-3.5 py-1.5 font-mono text-[11px] text-cream/85 backdrop-blur-sm transition-colors hover:border-lime hover:text-lime"
        >
          {paused ? (
            <Play className="h-3 w-3" aria-hidden="true" />
          ) : (
            <Pause className="h-3 w-3" aria-hidden="true" />
          )}
          <span>{paused ? 'Pornește benzile' : 'Oprește benzile'}</span>
        </button>
      </div>
    </section>
  );
}
