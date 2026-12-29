'use client';

import { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { siteContent } from '@/data/content';
import { useSceneStore } from '@/store/useSceneStore';
import { CurvedArchTransition } from '@/components/motion/SectionTransitions';
import { StripDisplayWord } from '@/components/motion/StripDisplayWord';
import { TickCounter } from '@/components/motion/TickCounter';
import { TallyButton } from '@/components/TallyButton';
import { BtaLogo } from '@/components/BtaLogo';
import { triggerTallyRegistration } from '@/lib/tally';
import { useRouteTransition } from '@/components/motion/RouteTransitionProvider';

/**
 * Exact `bta-draft-3` Proposal 01 · Closing CTA on Lime (Note 12 — Waterfall Stop 06):
 * - Dual concentric 40s rotating dashed orbits around the reflective dark 3D glass sphere CTA button.
 * - Button text sits strictly at `z-[40]` above the `z-[35]` 3D sphere, synced magnetically (`±12px`, `160ms`).
 */
export function ClosingCtaSection() {
  const { closingCta } = siteContent.home;
  const { navigate } = useRouteTransition();

  const orbZoneRef = useRef<HTMLDivElement | null>(null);
  const [mag, setMag] = useState({ x: 0, y: 0, pressed: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = orbZoneRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width * 0.5)) / (rect.width * 0.5);
    const dy = (e.clientY - (rect.top + rect.height * 0.5)) / (rect.height * 0.5);
    const x = Math.max(-12, Math.min(12, dx * 12));
    const y = Math.max(-12, Math.min(12, dy * 12));
    setMag((prev) => ({ ...prev, x, y }));
    useSceneStore.getState().setWaterfallMagnet({ x, y, pressed: mag.pressed });
  };

  const handlePointerLeave = () => {
    setMag({ x: 0, y: 0, pressed: false });
    useSceneStore.getState().setWaterfallMagnet({ x: 0, y: 0, pressed: false });
  };

  const handlePointerDown = () => {
    setMag((prev) => {
      const next = { ...prev, pressed: true };
      useSceneStore.getState().setWaterfallMagnet(next);
      return next;
    });
  };

  const handlePointerUp = () => {
    setMag((prev) => {
      const next = { ...prev, pressed: false };
      useSceneStore.getState().setWaterfallMagnet(next);
      return next;
    });
  };

  return (
    <div className="relative">
      <div className="relative z-20">
        <CurvedArchTransition fill="#C6FE33" />
      </div>

      <section
        aria-label="Înscrieri Business Tech Academy"
        data-header-surface="lime"
        data-surface="light"
        className="relative overflow-clip bg-lime pb-28 pt-10 text-carbon sm:pb-36 sm:pt-14"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-16">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="relative z-20 lg:col-span-7">
              <p className="font-mono text-xs font-medium text-carbon sm:text-sm">
                {closingCta.eyebrow}
              </p>

              <p className="mt-4 font-sans text-2xl font-bold tracking-tight text-carbon sm:text-3xl">
                {closingCta.tickPrefix}{' '}
                <span className="inline-block rounded-lg bg-carbon px-3 py-0.5 font-mono text-lime">
                  <TickCounter
                    from={closingCta.tickFrom}
                    to={closingCta.tickTo}
                    suffix={closingCta.tickUnit}
                  />
                </span>
              </p>

              <StripDisplayWord
                as="h2"
                text={closingCta.stripWord.replace('FĂ-L', 'FĂ\u2011L')}
                className="font-display-bta mt-6 text-left text-[clamp(3rem,8vw,7.2rem)] leading-[1.08] text-carbon"
              />

              <p className="mt-5 max-w-lg font-sans text-base font-medium text-carbon/90 sm:text-lg">
                {closingCta.deadlineLine}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-6">
                <TallyButton
                  label={closingCta.ctaLabel}
                  variant="carbonSolid"
                  className="px-7 py-4"
                />
                <BtaLogo surface="lime" variant="simple" className="w-[88px]" />
              </div>

              <div className="mt-9 border-t border-carbon/20 pt-6">
                <p className="font-mono text-[11px] uppercase tracking-wider text-carbon/70">
                  {'>_ ai întrebări înainte să aplici?'}
                </p>
                <a
                  href={`mailto:${siteContent.contact.generalEmail}`}
                  style={{ '--underline-color': '#1A1A1A' } as React.CSSProperties}
                  className="bta-underline-draw mt-1.5 font-display-bta text-2xl tracking-wide text-carbon sm:text-3xl"
                >
                  {siteContent.contact.generalEmail}
                </a>
              </div>
            </div>

            <div className="relative flex flex-col items-center justify-center lg:col-span-5">
              <div
                ref={orbZoneRef}
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                className="relative flex h-[340px] w-[340px] items-center justify-center sm:h-[380px] sm:w-[380px]"
              >
                <svg
                  viewBox="0 0 380 380"
                  fill="none"
                  aria-hidden="true"
                  className="bta-orbit-40 pointer-events-none absolute inset-0 h-full w-full text-carbon/45"
                >
                  <circle
                    cx="190"
                    cy="190"
                    r="176"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeDasharray="8 10"
                  />
                  <circle cx="190" cy="14" r="5" fill="#121212" />
                </svg>

                <svg
                  viewBox="0 0 380 380"
                  fill="none"
                  aria-hidden="true"
                  className="bta-orbit-56-rev pointer-events-none absolute inset-0 h-full w-full text-carbon/30"
                >
                  <circle cx="190" cy="190" r="146" stroke="currentColor" strokeWidth="1.2" />
                  <circle cx="336" cy="190" r="4" fill="#121212" />
                </svg>

                <div
                  data-waterfall-stop="6"
                  data-waterfall-size="236"
                  className="relative flex h-[236px] w-[236px] items-center justify-center"
                >
                  <button
                    type="button"
                    onClick={() => {
                      void triggerTallyRegistration(() => navigate('/inscriere'));
                    }}
                    data-cursor="magnetic"
                    data-cursor-label="Aplică ↗"
                    style={{
                      transform: `translate3d(${mag.x}px, ${mag.y}px, 0) scale(${
                        mag.pressed ? 0.97 : 1
                      })`,
                      transition: 'transform 160ms var(--bta-ease-out)',
                    }}
                    className="relative z-[40] flex h-[226px] w-[226px] flex-col items-center justify-center rounded-full border border-white/25 bg-[#121212]/48 text-center text-cream shadow-[0_24px_60px_rgba(18,18,18,0.35)] backdrop-blur-[2px] will-change-transform focus-visible:outline-carbon"
                  >
                    <ArrowUpRight className="h-7 w-7 text-lime" aria-hidden="true" />
                    <span className="font-display-bta mt-1.5 text-4xl leading-none tracking-wide text-pureWhite">
                      ÎNSCRIE-TE
                    </span>
                    <span className="mt-2 rounded-full border border-lime/45 bg-lime/15 px-3 py-0.5 font-mono text-[10px] font-semibold tracking-[0.06em] text-lime">
                      0 RON · TALLY
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
