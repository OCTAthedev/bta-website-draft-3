'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ClipRevealProps {
  children: React.ReactNode;
  className?: string;
  /** Figma Spec 07: inner media scale 1.15 -> 1 inside clip-path reveal (1.2s power4.out) */
  scaleMedia?: boolean;
  /** Optional scroll-scrubbed vertical parallax offset in px (e.g. -40 or +40) */
  parallaxY?: number;
  delay?: number;
}

/**
 * Figma Spec 07 & Case Study (3:1643) — Clip-Path Reveal + Media Zoom + Parallax Offset:
 * - Reveals content cleanly with `clip-path: inset(12% 0% 0% 0% round 24px) -> inset(0% round 24px)`
 *   over `1.2s power4.out` while scaling `[data-clip-media]` from `1.15 -> 1.0`.
 * - Optional scrubbed vertical parallax (`parallaxY`) for asymmetric two-column editorial offset.
 */
export function ClipReveal({
  children,
  className = '',
  scaleMedia = true,
  parallaxY = 0,
  delay = 0,
}: ClipRevealProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        {
          clipPath: 'inset(10% 0% 0% 0% round 24px)',
          opacity: 0.25,
          y: 28,
        },
        {
          clipPath: 'inset(0% 0% 0% 0% round 24px)',
          opacity: 1,
          y: 0,
          duration: 1.2,
          delay,
          ease: 'power4.out',
          clearProps: 'clipPath',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        }
      );

      if (scaleMedia) {
        const media = el.querySelectorAll<HTMLElement>('[data-clip-media]');
        if (media.length) {
          gsap.fromTo(
            media,
            { scale: 1.15 },
            {
              scale: 1,
              duration: 1.2,
              delay,
              ease: 'power4.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 86%',
                once: true,
              },
            }
          );
        }
      }

      if (parallaxY !== 0) {
        const mm = gsap.matchMedia();
        mm.add('(min-width: 1024px)', () => {
          gsap.fromTo(
            el,
            { y: parallaxY * -0.5 },
            {
              y: parallaxY * 0.5,
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.6,
              },
            }
          );
        });
      }
    }, el);

    return () => ctx.revert();
  }, [scaleMedia, parallaxY, delay]);

  return (
    <div ref={wrapRef} className={className}>
      {children}
    </div>
  );
}
