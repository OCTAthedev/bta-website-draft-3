'use client';

import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ScrollRevealParagraphProps {
  text: string;
  accentPhrase?: string;
  accentClassName?: string;
  className?: string;
  dimOpacity?: number;
}

/**
 * Figma Spec 10 (Node 3:388) — Scroll-Scrubbed Word-by-Word Paragraph Fill:
 * - Words start dim (`opacity: 0.16`, slight blur) and brighten sequentially scrubbed to scroll.
 * - Preserves full accessible text cleanly and renders at full opacity under reduced motion.
 */
export function ScrollRevealParagraph({
  text,
  accentPhrase,
  accentClassName = 'text-navy underline decoration-lime decoration-4 underline-offset-4',
  className = '',
  dimOpacity = 0.16,
}: ScrollRevealParagraphProps) {
  const containerRef = useRef<HTMLParagraphElement | null>(null);

  const tokens = useMemo(() => {
    const words = text.split(/\s+/).filter(Boolean);
    const accentWords = accentPhrase
      ? new Set(accentPhrase.toLowerCase().split(/\s+/).filter(Boolean))
      : null;

    // Preserve contiguous accent phrase matching
    const lowerText = text.toLowerCase();
    const accentStartChar = accentPhrase ? lowerText.indexOf(accentPhrase.toLowerCase()) : -1;
    const accentEndChar =
      accentPhrase && accentStartChar >= 0 ? accentStartChar + accentPhrase.length : -1;

    let cursor = 0;
    return words.map((word) => {
      const idx = text.indexOf(word, cursor);
      cursor = idx >= 0 ? idx + word.length : cursor;
      const inPhrase =
        accentStartChar >= 0 && idx >= accentStartChar && idx < accentEndChar;
      const isAccent =
        inPhrase || (!inPhrase && accentStartChar < 0 && accentWords?.has(word.toLowerCase()));
      return { word, isAccent: Boolean(isAccent) };
    });
  }, [text, accentPhrase]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const wordEls = el.querySelectorAll<HTMLElement>('[data-scrub-word]');
    if (!wordEls.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wordEls,
        { opacity: dimOpacity, filter: 'blur(3px)' },
        {
          opacity: 1,
          filter: 'blur(0px)',
          ease: 'none',
          stagger: 0.08,
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            end: 'bottom 46%',
            scrub: 0.45,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [dimOpacity, tokens]);

  return (
    <p ref={containerRef} aria-label={text} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {tokens.map((t, i) => (
          <span key={i}>
            <span
              data-scrub-word
              className={`inline-block will-change-[opacity,filter] ${
                t.isAccent ? accentClassName : ''
              }`}
            >
              {t.word}
            </span>
            {i < tokens.length - 1 ? ' ' : ''}
          </span>
        ))}
      </span>
    </p>
  );
}
