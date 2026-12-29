'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface CurvedArchTransitionProps {
  fill: string;
  bgAbove?: string;
}

/**
 * Reel 4 (@li.on.ai) Curved SVG Arch Section Transition:
 * Rises as a sweeping dome over the preceding dark/light band and smoothly
 * flattens into a razor-crisp horizontal plane as it scrolls into view.
 */
export function CurvedArchTransition({
  fill,
  bgAbove = 'transparent',
}: CurvedArchTransitionProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const path = pathRef.current;
    if (!wrap || !path) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      path.setAttribute('d', 'M0,120 Q720,90 1440,120 L1440,122 L0,122 Z');
      return;
    }

    const curve = { dip: 0 };
    const ctx = gsap.context(() => {
      gsap.to(curve, {
        dip: 44,
        ease: 'none',
        scrollTrigger: {
          trigger: wrap,
          start: 'top bottom',
          end: 'bottom 30%',
          scrub: 0.4,
        },
        onUpdate: () => {
          path.setAttribute(
            'd',
            `M0,120 Q720,${curve.dip.toFixed(1)} 1440,120 L1440,122 L0,122 Z`
          );
        },
      });
    }, wrap);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      style={{ backgroundColor: bgAbove }}
      className="pointer-events-none relative z-20 -mb-[1px] -mt-[76px] h-[78px] w-full overflow-hidden sm:-mt-[114px] sm:h-[116px]"
    >
      <svg
        viewBox="0 0 1440 122"
        preserveAspectRatio="none"
        className="block h-full w-full"
      >
        <path
          ref={pathRef}
          d="M0,120 Q720,0 1440,120 L1440,122 L0,122 Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}

interface PixelGridWipeProps {
  fromColor: string;
  toColor: string;
  accentColor?: string;
}

/**
 * Reel 4 (@li.on.ai) Stepped Pixel-Grid Block Wipe Transition:
 * Geometric mosaic cells stagger vertically on scroll between high-contrast sections.
 */
export function PixelGridWipe({
  fromColor,
  toColor,
  accentColor = '#C6FE33',
}: PixelGridWipeProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const cells = wrap.querySelectorAll<HTMLElement>('[data-wipe-cell]');
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cells,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'power2.out',
          stagger: { amount: 0.45, from: 'random' },
          scrollTrigger: {
            trigger: wrap,
            start: 'top 92%',
            end: 'bottom 42%',
            scrub: 0.45,
          },
        }
      );
    }, wrap);

    return () => ctx.revert();
  }, []);

  const cols = 16;
  const accentIndices = new Set([3, 10, 14]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      style={{ backgroundColor: fromColor }}
      className="pointer-events-none relative z-20 -mb-[1px] grid h-14 w-full grid-cols-8 overflow-hidden sm:h-20 sm:grid-cols-16"
    >
      {Array.from({ length: cols }).map((_, idx) => (
        <div key={idx} className="relative h-full w-full">
          <span
            data-wipe-cell
            style={{
              backgroundColor: accentIndices.has(idx) ? accentColor : toColor,
            }}
            className={`absolute inset-x-0 bottom-0 origin-bottom will-change-transform ${
              idx % 3 === 0 ? 'h-full' : idx % 2 === 0 ? 'h-3/4' : 'h-1/2'
            }`}
          />
          <span
            data-wipe-cell
            style={{ backgroundColor: toColor }}
            className="absolute inset-x-0 bottom-0 h-1/2 origin-bottom will-change-transform"
          />
        </div>
      ))}
    </div>
  );
}
