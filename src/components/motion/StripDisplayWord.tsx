'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function createSeededRandom(seed: number) {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

interface StripDisplayWordProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div';
  accentWord?: string;
  accentClassName?: string;
  className?: string;
  /** Strip width in px at desktop scale (Ovra reference uses ~26px) */
  stripWidthPx?: number;
  /** Ovra Section 2 signature: slow 10vh upward drift over 2.4s after landing */
  driftOnEnter?: boolean;
  /** ScrollTrigger start position */
  start?: string;
  /** Animate immediately on mount (e.g. Hero/subpage top) instead of waiting for ScrollTrigger */
  immediate?: boolean;
  /** External gate (e.g. preloaderDone) */
  triggerReady?: boolean;
}

/**
 * Exact Ovra Pendant-Lamp Vertical-Strip Masked Typography Primitive:
 * - Splits each rendered display line into deterministic ~26px vertical clipping strips
 *   (`overflow: hidden`) with seeded pseudo-random delays (`delay + r * 260ms`).
 * - Slides cleanly out of/into the mask using Ovra's measured easing `cubic-bezier(.22,.8,.3,1)`.
 * - Preserves semantic accessible text via `sr-only` and falls back to clean static text
 *   under `prefers-reduced-motion: reduce`.
 */
export function StripDisplayWord({
  text,
  as: Tag = 'h2',
  accentWord,
  accentClassName = 'text-lime',
  className = '',
  stripWidthPx = 26,
  driftOnEnter = false,
  start = 'top 84%',
  immediate = false,
  triggerReady = true,
}: StripDisplayWordProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const ghostRef = useRef<HTMLSpanElement | null>(null);
  const driftRef = useRef<HTMLDivElement | null>(null);
  const hasPlayedRef = useRef(false);

  const [strips, setStrips] = useState<Array<{ left: number; width: number; r: number }>>(
    []
  );
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }, []);

  // Measure line width and slice into Ovra vertical strips cleanly on mount & resize
  useEffect(() => {
    const ghost = ghostRef.current;
    if (!ghost || reducedMotion) return;

    const rebuild = () => {
      const rect = ghost.getBoundingClientRect();
      // Only slice single-line display headings; multi-line wraps fall back to crisp block mask
      const style = window.getComputedStyle(ghost);
      const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.13;
      const isSingleLine = rect.height <= lineHeight * 1.45;

      if (!isSingleLine || rect.width < 20) {
        setStrips([]);
        return;
      }

      const sw = Math.max(10, Math.min(stripWidthPx, rect.width / 8));
      const count = Math.ceil(rect.width / sw) + 1;
      const rnd = createSeededRandom(text.length * 13 + text.charCodeAt(0));
      const next: Array<{ left: number; width: number; r: number }> = [];
      for (let i = 0; i < count; i++) {
        next.push({
          left: i * sw,
          width: sw + 0.8,
          r: rnd(),
        });
      }
      setStrips(next);
    };

    const ro = new ResizeObserver(rebuild);
    ro.observe(ghost);
    if (document.fonts) {
      document.fonts.ready.then(rebuild).catch(() => {});
    }
    rebuild();

    return () => ro.disconnect();
  }, [text, stripWidthPx, reducedMotion]);

  // Animate strips on viewport entry (or immediate mount)
  useEffect(() => {
    const host = hostRef.current;
    if (!host || !triggerReady || reducedMotion) return;

    const play = () => {
      if (hasPlayedRef.current) return;
      hasPlayedRef.current = true;

      const innerEls = host.querySelectorAll<HTMLElement>('[data-ovra-strip-inner]');
      if (innerEls.length > 0) {
        innerEls.forEach((el) => {
          const r = parseFloat(el.dataset.seedR || '0');
          el.animate(
            [{ transform: 'translate3d(0, 108%, 0)' }, { transform: 'translate3d(0, 0%, 0)' }],
            {
              duration: 380,
              delay: Math.round(r * 260),
              easing: 'cubic-bezier(0.22, 0.8, 0.3, 1)',
              fill: 'both',
            }
          );
        });
      } else {
        const fallback = host.querySelector<HTMLElement>('[data-ovra-fallback]');
        if (fallback) {
          gsap.fromTo(
            fallback,
            { yPercent: 105, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.72, ease: 'power3.out' }
          );
        }
      }

      // Ovra Section 2 post-landing slow upward editorial drift
      if (driftOnEnter && driftRef.current) {
        driftRef.current.animate(
          [
            { transform: 'translate3d(0, 48px, 0)' },
            { transform: 'translate3d(0, 0px, 0)' },
          ],
          {
            duration: 2100,
            delay: 140,
            easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)',
            fill: 'backwards',
          }
        );
      }
    };

    if (immediate) {
      play();
      return;
    }

    const st = ScrollTrigger.create({
      trigger: host,
      start,
      once: true,
      onEnter: play,
    });

    return () => st.kill();
  }, [strips, triggerReady, immediate, start, driftOnEnter, reducedMotion]);

  const renderStyledText = () => {
    if (!accentWord || !text.includes(accentWord)) return text;
    const idx = text.indexOf(accentWord);
    const before = text.slice(0, idx);
    const after = text.slice(idx + accentWord.length);
    return (
      <>
        {before}
        <span className={accentClassName}>{accentWord}</span>
        {after}
      </>
    );
  };

  return (
    <Tag aria-label={text} className={className}>
      <span className="sr-only">{text}</span>
      <div ref={driftRef} aria-hidden="true" className="will-change-transform">
        <div ref={hostRef} className="ovra-word max-w-full">
          {/* Ghost measures exact natural typography layout; stays visible when reducedMotion or wrapped */}
          <span
            ref={ghostRef}
            data-ovra-fallback
            className={
              strips.length > 0 && !reducedMotion
                ? 'ovra-word-ghost'
                : 'inline-block'
            }
          >
            {renderStyledText()}
          </span>

          {!reducedMotion &&
            strips.map((s, idx) => (
              <span
                key={idx}
                className="ovra-strip"
                style={{ left: `${s.left}px`, width: `${s.width}px` }}
              >
                <span
                  data-ovra-strip-inner
                  data-seed-r={s.r}
                  className="ovra-strip-inner"
                  style={{
                    left: `${-s.left}px`,
                    transform: hasPlayedRef.current
                      ? 'translate3d(0, 0%, 0)'
                      : 'translate3d(0, 108%, 0)',
                  }}
                >
                  {renderStyledText()}
                </span>
              </span>
            ))}
        </div>
      </div>
    </Tag>
  );
}
