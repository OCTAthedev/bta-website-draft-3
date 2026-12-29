'use client';

import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { siteContent } from '@/data/content';
import { withBasePath } from '@/lib/basePath';
import { useSceneStore } from '@/store/useSceneStore';
import { CurvedArchTransition } from '@/components/motion/SectionTransitions';
import { StripDisplayWord } from '@/components/motion/StripDisplayWord';
import { ScrollRevealParagraph } from '@/components/motion/ScrollRevealParagraph';
import { useRouteTransition } from '@/components/motion/RouteTransitionProvider';

/**
 * `bta-draft-3` Proposal 01 · Acasă Mission Section (Notes 05 & 06):
 * - Curved Cream arch rising cleanly out of the X tapes.
 * - 12-strip reveal heading `DE LA COD LA BUSINESS`.
 * - Left: Dark rounded Sphere Dock Card (`STOP 02 · ANDOCARE`) whose dock ring pulses (`scale 1 -> 1.06`)
 *   when the reflective 3D Waterfall Glass Sphere docks!
 */
export function OverviewSection() {
  const { overview } = siteContent.home;
  const { navigate } = useRouteTransition();
  const activeStop = useSceneStore((s) => s.waterfallActiveStop);
  const [pulseKey, setPulseKey] = useState(0);

  useEffect(() => {
    if (activeStop === 2) {
      setPulseKey((k) => k + 1);
    }
  }, [activeStop]);

  const docked = activeStop === 2;

  return (
    <div className="relative z-20">
      <CurvedArchTransition fill="#FFF7DC" />

      <section
        id="despre"
        data-header-surface="cream"
        data-surface="light"
        className="relative bg-cream pb-24 pt-12 text-carbon sm:pb-32 sm:pt-16"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-16">
          <p className="font-mono text-xs font-medium text-navy sm:text-sm">
            {overview.eyebrow}
          </p>

          <StripDisplayWord
            as="h2"
            text={overview.stripWord}
            stripWidthPx={56}
            driftOnEnter
            className="font-display-bta mt-4 text-left text-[clamp(3.2rem,9vw,8.2rem)] leading-[1.1] text-carbon"
          />

          <div className="mt-12 grid grid-cols-1 items-center gap-10 border-t border-carbon/15 pt-10 lg:grid-cols-12">
            {/* Waterfall Stop 02: Sphere Dock Card */}
            <div className="flex justify-center lg:col-span-5 lg:justify-start">
              <div className="relative flex h-[420px] w-full max-w-[400px] flex-col items-center justify-between overflow-hidden rounded-[28px] border border-carbon/15 bg-[#121212] p-6 text-cream shadow-[0_28px_64px_rgba(18,18,18,0.18)] sm:h-[460px]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 48%, rgba(198,244,50,0.22) 0%, rgba(198,244,50,0.05) 45%, rgba(18,18,18,0) 72%)',
                  }}
                />

                <div className="relative z-10 flex w-full items-center justify-between font-mono text-[10px] uppercase tracking-[0.06em]">
                  <span className="inline-flex items-center gap-2 rounded-full border border-lime/35 bg-lime/10 px-3 py-1 text-lime">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        docked ? 'bg-lime shadow-[0_0_8px_#c6fe33]' : 'bg-cream/40'
                      }`}
                    />
                    STOP 02 · ANDOCARE
                  </span>
                  <span className="text-cream/45">245PX</span>
                </div>

                <div
                  data-waterfall-stop="2"
                  data-waterfall-size="245"
                  className="relative z-10 flex h-[245px] w-[245px] items-center justify-center"
                >
                  <div
                    key={pulseKey}
                    aria-hidden="true"
                    className={`absolute inset-0 rounded-full border border-dashed transition-colors duration-300 ${
                      docked
                        ? 'bta-dock-pulse border-lime/75 shadow-[0_0_48px_rgba(198,244,50,0.24)]'
                        : 'border-cream/20'
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-4 rounded-full border border-white/[0.1]"
                  />
                </div>

                <div className="relative z-10 flex w-full items-center justify-between font-mono text-[10px] uppercase tracking-[0.06em] text-cream/55">
                  <span>BTA · PERSPECTIVĂ</span>
                  <span className={docked ? 'text-lime' : ''}>
                    {docked ? '● ANDOCAT' : '○ ÎN TRANZIT'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Bold Founder Statement */}
            <div className="space-y-7 lg:col-span-7 lg:pl-4">
              <h3 className="font-display-bta text-left text-[clamp(2.4rem,4.6vw,4.1rem)] leading-[1.06] text-carbon">
                ÎȚI DĂM PERSPECTIVA DE{' '}
                <span className="text-navy underline decoration-lime decoration-[5px] underline-offset-4">
                  FONDATOR
                </span>
                , NU ÎNCĂ UN CURS.
              </h3>

              <ScrollRevealParagraph
                text={overview.lead}
                accentPhrase="o perspectivă nouă"
                accentClassName="text-navy font-bold"
                className="font-sans text-lg font-semibold leading-relaxed text-carbon/90 sm:text-xl"
              />

              <div className="grid grid-cols-1 gap-6 border-t border-carbon/15 pt-6 sm:grid-cols-2">
                <p className="font-sans text-sm leading-relaxed text-carbon/82 sm:text-base">
                  {overview.colLeft}
                </p>
                <p className="font-sans text-sm leading-relaxed text-carbon/82 sm:text-base">
                  {overview.colRight}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-6 pt-2">
                <a
                  href={withBasePath(overview.ctaHref)}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    navigate(overview.ctaHref);
                  }}
                  className="bta-btn-ovra rounded-lg border-carbon bg-carbon px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.04em] text-lime hover:border-navy hover:bg-navy hover:text-cream sm:text-sm"
                >
                  <span>DESCOPERĂ MISIUNEA</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>

                <span className="font-mono text-xs text-navy/80">
                  {'>_ echipă · mentorat · validare · demo day'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
