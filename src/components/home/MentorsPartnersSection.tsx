'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { siteContent } from '@/data/content';
import { withBasePath } from '@/lib/basePath';
import { useSceneStore } from '@/store/useSceneStore';
import { useRouteTransition } from '@/components/motion/RouteTransitionProvider';

const SLIDE_DURATION_MS = 6000;

/**
 * Strict `bta-draft-3` Proposal 01 · Testimonial Quote Lens (Stop 05, Note 10):
 * - Centered dark `#121212` testimonial block where the reflective 3D Waterfall Sphere (`220px`)
 *   magnifies & prismatically refracts the giant Lime `“` quotation mark, rolling `360°` whenever
 *   the 6s quote advances!
 */
export function MentorsPartnersSection() {
  const previewMentors = siteContent.mentors.slice(0, 4);
  const { navigate } = useRouteTransition();
  const activeStop = useSceneStore((s) => s.waterfallActiveStop);

  const quoteRef = useRef<HTMLDivElement | null>(null);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [quotePaused, setQuotePaused] = useState(false);
  const [quoteProgress, setQuoteProgress] = useState(0);

  const changeQuote = (nextIdx: number) => {
    setQuoteIdx(nextIdx);
    setQuoteProgress(0);
    useSceneStore.getState().triggerOrbFullSpin();
  };

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || quotePaused) return;

    let rafId = 0;
    let start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / SLIDE_DURATION_MS);
      setQuoteProgress(ratio);

      if (elapsed >= SLIDE_DURATION_MS) {
        start = now;
        const next = (quoteIdx + 1) % previewMentors.length;
        setQuoteIdx(next);
        useSceneStore.getState().triggerOrbFullSpin();
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [quotePaused, quoteIdx, previewMentors.length]);

  useEffect(() => {
    const el = quoteRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 18, filter: 'blur(5px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.65, ease: 'power3.out' }
      );
    }, el);
    return () => ctx.revert();
  }, [quoteIdx]);

  const activeQuote = previewMentors[quoteIdx];

  return (
    <section
      id="mentori"
      data-header-surface="carbon"
      className="relative z-20 overflow-clip bg-[#121212] py-24 text-cream sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2.5 font-mono text-xs text-lime">
            <span>{'>_ voci din industrie'}</span>
            <span className="rounded-full border border-lime/30 bg-lime/10 px-2.5 py-0.5 text-[10px]">
              STOP 05 · LENTILĂ CITAT
            </span>
          </div>

          <a
            href={withBasePath('/mentori')}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              navigate('/mentori');
            }}
            className="bta-underline-draw inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.04em] text-cream/85 hover:text-lime"
          >
            <span>Vezi toți mentorii & proiectele</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Stop 05 Quote Lens */}
        <div
          onMouseEnter={() => setQuotePaused(true)}
          onMouseLeave={() => setQuotePaused(false)}
          className="mx-auto mt-10 max-w-4xl text-center"
        >
          <div
            data-waterfall-stop="5"
            data-waterfall-size="220"
            className="relative mx-auto flex h-[220px] w-[220px] items-center justify-center"
          >
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 rounded-full border transition-all duration-500 ${
                activeStop === 5
                  ? 'border-lime/45 shadow-[0_0_80px_rgba(198,244,50,0.24)]'
                  : 'border-white/[0.08]'
              }`}
            />
            <span
              aria-hidden="true"
              className="font-display-bta pointer-events-none relative -top-3 select-none text-[248px] leading-none text-lime drop-shadow-[0_0_48px_rgba(198,254,51,0.55)]"
            >
              “
            </span>
          </div>

          <div ref={quoteRef} className="mt-6 min-h-[156px] sm:min-h-[144px]">
            <blockquote className="font-sans text-2xl font-medium leading-snug text-[#f3e6c4] sm:text-4xl">
              {activeQuote.quote}
            </blockquote>

            <div className="mt-7 flex flex-col items-center justify-center gap-1">
              <p className="font-sans text-base font-bold text-pureWhite">
                {activeQuote.name}
              </p>
              <p className="font-mono text-xs text-cream/65">
                {activeQuote.role} · {activeQuote.company} ·{' '}
                <span className="text-lime">{activeQuote.domain}</span>
              </p>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-center gap-4">
            <div className="flex items-center gap-2" role="tablist" aria-label="Citate mentori BTA">
              {previewMentors.map((m, idx) => {
                const isActive = idx === quoteIdx;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Citat ${idx + 1}: ${m.name}`}
                    onClick={() => changeQuote(idx)}
                    className={`relative h-2 overflow-hidden rounded-full transition-all duration-500 ${
                      isActive ? 'w-12 bg-cream/20' : 'w-2.5 bg-cream/25 hover:bg-cream/55'
                    }`}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 block w-full origin-left rounded-full bg-lime"
                        style={{
                          transform: `scaleX(${Math.max(0.08, quotePaused ? 1 : quoteProgress)})`,
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setQuotePaused((p) => !p)}
              aria-label={quotePaused ? 'Pornește rotația citatelor' : 'Oprește rotația citatelor'}
              className="grid h-8 w-8 place-items-center rounded-full border border-cream/25 text-cream/80 transition-colors hover:border-lime hover:text-lime"
            >
              {quotePaused ? (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
