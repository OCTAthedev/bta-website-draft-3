'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface TickCounterProps {
  from: number;
  to: number;
  suffix?: string;
  className?: string;
  /** Figma Spec 09: 1.8s power2.out count when 50% in view */
  durationSec?: number;
  /** Optional synced Lime progress bar width (0..100%) */
  barPercent?: number;
  barTrackClassName?: string;
  barFillClassName?: string;
}

/**
 * Upgraded Figma Spec 09 Counter + Synced Progress Bar:
 * - Triggers cleanly when 50% in view (`IntersectionObserver` threshold 0.5 / ScrollTrigger).
 * - Counts smoothly over 1.8s (`power2.out`) while syncing an optional Lime progress bar.
 * - Falls back to static final value under `prefers-reduced-motion: reduce`.
 */
export function TickCounter({
  from,
  to,
  suffix = '',
  className = '',
  durationSec = 1.8,
  barPercent,
  barTrackClassName = 'mt-3 h-[2px] w-full overflow-hidden bg-cream/15',
  barFillClassName = 'h-full origin-left bg-lime will-change-transform',
}: TickCounterProps) {
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);
  const [val, setVal] = useState(to);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setVal(to);
      if (barRef.current && barPercent !== undefined) {
        barRef.current.style.transform = `scaleX(${Math.max(0, Math.min(1, barPercent / 100))})`;
      }
      return;
    }

    if (barRef.current && barPercent !== undefined) {
      barRef.current.style.transform = 'scaleX(0)';
    }

    const obj = { current: from };
    let tween: gsap.core.Tween | null = null;
    let barTween: gsap.core.Tween | null = null;
    let played = false;

    const run = () => {
      if (played) return;
      played = true;

      const startVal = from > to ? Math.min(from, to + 240) : from;
      obj.current = startVal;
      setVal(Math.round(startVal));

      tween = gsap.to(obj, {
        current: to,
        duration: durationSec,
        ease: 'power2.out',
        onUpdate: () => {
          setVal(Math.round(obj.current));
        },
      });

      if (barRef.current && barPercent !== undefined) {
        barTween = gsap.fromTo(
          barRef.current,
          { scaleX: 0 },
          {
            scaleX: Math.max(0.02, Math.min(1, barPercent / 100)),
            duration: durationSec,
            ease: 'power2.out',
          }
        );
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.45)) {
          run();
          observer.disconnect();
        }
      },
      { threshold: [0.45, 0.55] }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      tween?.kill();
      barTween?.kill();
    };
  }, [from, to, durationSec, barPercent]);

  if (barPercent !== undefined) {
    return (
      <span ref={hostRef} className="block w-full">
        <span className={`inline-block tabular-nums ${className}`}>
          {val}
          {suffix ? ` ${suffix}` : ''}
        </span>
        <span aria-hidden="true" className={`block ${barTrackClassName}`}>
          <span ref={barRef} className={`block ${barFillClassName}`} />
        </span>
      </span>
    );
  }

  return (
    <span ref={hostRef} className={`tabular-nums ${className}`}>
      {val}
      {suffix ? ` ${suffix}` : ''}
    </span>
  );
}
