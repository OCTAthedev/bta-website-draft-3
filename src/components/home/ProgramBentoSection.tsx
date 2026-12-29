'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { siteContent } from '@/data/content';
import { useSceneStore } from '@/store/useSceneStore';
import { PixelGridWipe } from '@/components/motion/SectionTransitions';
import { StripDisplayWord } from '@/components/motion/StripDisplayWord';
import { TickCounter } from '@/components/motion/TickCounter';
import { ClipReveal } from '@/components/motion/ClipReveal';

gsap.registerPlugin(ScrollTrigger);

const CORE_BULLETS = [
  'Echipe mixte tech + produs',
  'Validare directă pe piață',
  'Prototip funcțional (MVP)',
  'Prezentare live pe scenă la Demo Day',
] as const;

/**
 * Strict `bta-draft-3` Proposal 01 · Program Bento (Notes 07 & 08):
 * - Pixel-step transition from Cream into Carbon `#121212`.
 * - Drifting 80px grid + 240px radial cursor spotlight brightening grid lines around pointer.
 * - Strict Figma 3-card Bento: Large Navy `ECHIPĂ & PRODUS` left with 4 bullets & Stop 03 Cyan sphere dock;
 *   right column stacks Orange `GRATUIT` + Cream `MENTORAT REAL`.
 */
export function ProgramBentoSection() {
  const { program } = siteContent.home;
  const { team, free, mentorship } = program.cards;
  const activeStop = useSceneStore((s) => s.waterfallActiveStop);

  const sectionRef = useRef<HTMLElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const [spotActive, setSpotActive] = useState(false);

  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const bullets = sec.querySelectorAll<HTMLElement>('[data-ovra-spec]');
      if (bullets.length) {
        gsap.fromTo(
          bullets,
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.48,
            stagger: 0.09,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sec,
              start: 'top 72%',
              once: true,
            },
          }
        );
      }
    }, sec);

    return () => ctx.revert();
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const sec = sectionRef.current;
    const spot = spotlightRef.current;
    if (!sec || !spot) return;
    const rect = sec.getBoundingClientRect();
    spot.style.setProperty('--gx', `${e.clientX - rect.left}px`);
    spot.style.setProperty('--gy', `${e.clientY - rect.top}px`);
    if (!spotActive) setSpotActive(true);
  };

  return (
    <div className="relative z-20">
      <PixelGridWipe
        fromColor="#FFF7DC"
        toColor="#121212"
        accentColor="#C6FE33"
      />

      <section
        ref={sectionRef}
        id="program"
        data-header-surface="carbon"
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setSpotActive(false)}
        className="relative overflow-clip bg-[#121212] pb-24 pt-16 text-cream sm:pb-32 sm:pt-24"
      >
        {/* Note 07: Continuous drifting 80px grid + 240px cursor spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[80px] inset-x-0 bottom-0 overflow-hidden"
        >
          <div
            className="bta-grid-drift h-[calc(100%+80px)] w-full opacity-[0.05]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(243,230,196,1) 1px, transparent 1px), linear-gradient(to bottom, rgba(243,230,196,1) 1px, transparent 1px)',
              backgroundSize: '80px 80px',
            }}
          />
        </div>
        <div
          ref={spotlightRef}
          aria-hidden="true"
          className="pointer-events-none absolute -top-[80px] inset-x-0 bottom-0 transition-opacity duration-300"
          style={{
            opacity: spotActive ? 1 : 0,
            maskImage:
              'radial-gradient(240px circle at var(--gx, 50%) calc(var(--gy, 50%) + 80px), black 0%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(240px circle at var(--gx, 50%) calc(var(--gy, 50%) + 80px), black 0%, transparent 100%)',
          }}
        >
          <div
            className="bta-grid-drift h-[calc(100%+80px)] w-full opacity-[0.16]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(198,244,50,1) 1px, transparent 1px), linear-gradient(to bottom, rgba(198,244,50,1) 1px, transparent 1px)',
              backgroundSize: '80px 80px',
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-16">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs text-lime sm:text-sm">
                {program.eyebrow}
              </p>
              <StripDisplayWord
                as="h2"
                text={program.stripWord}
                accentWord="APLICAT."
                accentClassName="text-lime"
                className="font-display-bta mt-3 text-left text-[clamp(2.9rem,6.6vw,5.8rem)] leading-[1.12] text-cream"
              />
            </div>
            <p className="max-w-md font-sans text-base leading-relaxed text-cream/80">
              {program.subtitle}
            </p>
          </div>

          {/* Strict Figma 3-Card Bento */}
          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-12">
            {/* Large Left Card — NAVY (#05193B) + Stop 03 Cyan Caustic Sphere */}
            <ClipReveal className="md:col-span-7 md:row-span-2">
              <article className="group relative flex h-full flex-col justify-between overflow-hidden rounded-bta border border-cream/15 bg-navy p-7 text-cream transition-colors duration-300 hover:border-[#5ee7ff]/70 sm:p-10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-20 -right-12 h-72 w-72 rounded-full opacity-55"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(94,231,255,0.34) 0%, rgba(94,231,255,0.08) 46%, rgba(5,25,59,0) 72%)',
                    filter: 'blur(42px)',
                  }}
                />

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-xs text-[#5ee7ff] sm:text-sm">
                      {'>_ 3 săptămâni · construcție'}
                    </p>
                    <span
                      className={`rounded-full border px-3 py-0.5 font-mono text-[10px] tracking-wider transition-colors ${
                        activeStop === 3
                          ? 'border-[#5ee7ff] bg-[#5ee7ff]/15 text-[#5ee7ff]'
                          : 'border-cream/25 text-cream/65'
                      }`}
                    >
                      STOP 03 · CYAN
                    </span>
                  </div>

                  <h3 className="bta-underline-draw font-display-bta mt-3 text-left text-[clamp(2.8rem,5.4vw,4.8rem)] leading-[1.08] text-pureWhite">
                    {team.title}
                  </h3>
                  <p className="mt-3 max-w-lg font-sans text-base leading-relaxed text-cream/85">
                    {team.body}
                  </p>
                </div>

                <div className="relative z-10 mt-8 grid grid-cols-1 items-center gap-8 sm:grid-cols-12">
                  <ul className="space-y-3.5 sm:col-span-7">
                    {CORE_BULLETS.map((spec) => (
                      <li
                        key={spec}
                        data-ovra-spec
                        className="flex items-start gap-3 font-mono text-xs leading-snug text-cream/92 sm:text-[13px]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#5ee7ff]"
                        />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-col items-center justify-center sm:col-span-5">
                    <div
                      data-waterfall-stop="3"
                      data-waterfall-size="185"
                      className="relative flex h-[185px] w-[185px] items-center justify-center"
                    >
                      <div
                        aria-hidden="true"
                        className={`absolute inset-0 rounded-full border border-dashed transition-all duration-300 ${
                          activeStop === 3
                            ? 'scale-105 border-[#5ee7ff]/80 shadow-[0_0_40px_rgba(94,231,255,0.28)]'
                            : 'border-cream/20'
                        }`}
                      />
                    </div>
                    <span className="mt-3 font-mono text-[10px] uppercase tracking-widest text-[#5ee7ff]/75">
                      {'>_ caustic · cyan'}
                    </span>
                  </div>
                </div>
              </article>
            </ClipReveal>

            {/* Top Right Card — ORANGE (#FD6021) GRATUIT */}
            <ClipReveal className="md:col-span-5" delay={0.08}>
              <article className="group flex h-full flex-col justify-between rounded-bta bg-orange p-7 text-carbon sm:p-9">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-xs font-medium text-carbon sm:text-sm">
                    {free.tag}
                  </p>
                  <span className="rounded-lg bg-carbon px-3.5 py-1.5 font-mono text-sm font-semibold text-lime">
                    <TickCounter
                      from={free.tickFrom}
                      to={free.tickTo}
                      suffix={free.unit}
                    />
                  </span>
                </div>
                <div className="mt-8">
                  <h3
                    style={{ '--underline-color': '#1A1A1A' } as React.CSSProperties}
                    className="bta-underline-draw font-display-bta text-left text-[clamp(2.6rem,4.8vw,4.2rem)] leading-[1.1] text-carbon"
                  >
                    {free.title}
                  </h3>
                  <p className="mt-3 font-sans text-base font-medium leading-relaxed text-carbon">
                    {free.body}
                  </p>
                </div>
              </article>
            </ClipReveal>

            {/* Bottom Right Card — CREAM (#FFF7DC) MENTORAT REAL */}
            <ClipReveal className="md:col-span-5" delay={0.14}>
              <article className="group flex h-full flex-col justify-between rounded-bta bg-cream p-7 text-carbon sm:p-9">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-xs font-medium text-navy sm:text-sm">
                    {mentorship.tag}
                  </p>
                  <img
                    src={siteContent.assets.logos.markOrange}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="h-7 w-auto object-contain"
                  />
                </div>
                <div className="mt-8">
                  <h3
                    style={{ '--underline-color': '#05193B' } as React.CSSProperties}
                    className="bta-underline-draw font-display-bta text-left text-[clamp(2.6rem,4.8vw,4.2rem)] leading-[1.1] text-carbon"
                  >
                    {mentorship.title}
                  </h3>
                  <p className="mt-3 font-sans text-base font-medium leading-relaxed text-carbon/90">
                    {mentorship.body}
                  </p>
                </div>
              </article>
            </ClipReveal>
          </div>
        </div>
      </section>
    </div>
  );
}
