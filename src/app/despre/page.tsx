'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { siteContent } from '@/data/content';
import { TopographyCanvas } from '@/components/motion/TopographyCanvas';
import { ScrambleWord } from '@/components/motion/ScrambleWord';
import { ShutterStripsTransition } from '@/components/motion/ShutterStripsTransition';
import { ScrollStripWord } from '@/components/motion/ScrollStripWord';
import { AsciiObjectCanvas, AsciiShape } from '@/components/motion/AsciiObjectCanvas';
import { TallyButton } from '@/components/TallyButton';
import { NextPageBand } from '@/components/motion/NextPageBand';
import { Footer } from '@/components/Footer';

const ARCH_SHAPES: AsciiShape[] = ['sphere', 'prism', 'rings'];

/**
 * Strict `bta-draft-3` Proposal 02 · Despre:
 * - Navy Hero with TopographyCanvas + ASCII scramble `FONDATORI`.
 * - 24-slat Shutter-Strip transitions (zero X tapes on Despre).
 * - Cream `MISIUNE` giant 20-strip scroll reveal + side-by-side Misiunea & Viziunea cards.
 * - Carbon Archetypes with frosted glass `ASCII LIVE` panel (`sphere`/`prism`/`rings`),
 *   smooth `grid-template-rows` accordion, and attached frosted-glass hover card (`200×250px`).
 * - Cream FAQ accordion + expanding Lime `NextPageBand` -> `/mentori`.
 */
export default function DesprePage() {
  const { despre, brand } = siteContent;
  const [activeArchIdx, setActiveArchIdx] = useState(0);
  const [hoveredArchIdx, setHoveredArchIdx] = useState<number | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string>(despre.faqs[0]?.id ?? 'faq-1');

  const archSectionRef = useRef<HTMLDivElement | null>(null);
  const cardElRef = useRef<HTMLDivElement | null>(null);
  const anchorElRef = useRef<HTMLDivElement | null>(null);
  const targetPtrRef = useRef({ x: 0, y: 0 });
  const curPtrRef = useRef({ x: 0, y: 0, rot: 0 });
  const hoveringRef = useRef(false);

  useEffect(() => {
    hoveringRef.current = hoveredArchIdx !== null;
  }, [hoveredArchIdx]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!hoveringRef.current) return;

      const t = targetPtrRef.current;
      const c = curPtrRef.current;

      if (reduced) {
        c.x = t.x;
        c.y = t.y;
        c.rot = 0;
      } else {
        const vx = t.x - c.x;
        c.x += vx * 0.18;
        c.y += (t.y - c.y) * 0.18;
        const targetRot = Math.max(-6, Math.min(6, vx * 0.22));
        c.rot += (targetRot - c.rot) * 0.2;
      }

      if (cardElRef.current) {
        cardElRef.current.style.transform = `translate3d(${(c.x + 22).toFixed(1)}px, ${(c.y - 125).toFixed(1)}px, 0) rotate(${c.rot.toFixed(2)}deg)`;
      }
      if (anchorElRef.current) {
        anchorElRef.current.style.transform = `translate3d(${(t.x - 17).toFixed(1)}px, ${(t.y - 17).toFixed(1)}px, 0)`;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleAccordionPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const host = archSectionRef.current;
    if (!host) return;
    const rect = host.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (!hoveringRef.current) {
      curPtrRef.current.x = x;
      curPtrRef.current.y = y;
    }
    targetPtrRef.current = { x, y };
  };

  const activeArch = despre.archetypes[activeArchIdx];
  const hoverArch = despre.archetypes[hoveredArchIdx ?? activeArchIdx];
  const hoverShape = ARCH_SHAPES[hoveredArchIdx ?? activeArchIdx];

  return (
    <main className="overflow-x-clip">
      <section
        data-header-surface="navy"
        className="relative z-20 overflow-clip bg-navy pb-24 pt-32 text-cream sm:pb-32 sm:pt-40"
      >
        <TopographyCanvas />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-16">
          <p className="font-mono text-xs text-lime sm:text-sm">
            {despre.eyebrow}
          </p>

          <h1 className="font-display-bta mt-4 max-w-5xl text-left text-[clamp(3.1rem,7.5vw,6.8rem)] leading-[1.08] text-[#f3e6c4]">
            <span>UN TRASEU CONCRET PENTRU VIITORII </span>
            <ScrambleWord word="FONDATORI" className="text-lime" />
          </h1>

          <p className="mt-6 max-w-2xl font-sans text-lg leading-relaxed text-[#f3e6c4]/85 sm:text-xl">
            {despre.subtitle}
          </p>
        </div>
      </section>

      <ShutterStripsTransition fromColor="#05193B" toColor="#FFF7DC" />

      <section
        aria-label="Misiunea și Viziunea"
        data-header-surface="cream"
        data-surface="light"
        className="relative z-20 bg-cream pb-24 pt-12 text-carbon sm:pb-32 sm:pt-16"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-16">
          <p className="font-mono text-xs font-medium text-navy sm:text-sm">
            {'>_ manifest bta · 20 benzi'}
          </p>

          <ScrollStripWord
            word="MISIUNE"
            strips={20}
            className="font-display-bta mt-2 text-[clamp(4.8rem,15.5vw,13.5rem)] leading-[0.94] tracking-[-0.02em] text-carbon"
          />

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            <article className="flex flex-col justify-between rounded-[28px] border border-carbon/15 bg-pureWhite/85 p-8 text-carbon shadow-[0_20px_50px_rgba(26,26,26,0.06)] sm:p-11">
              <div>
                <p className="font-mono text-xs font-medium text-navy">
                  {despre.mission.tag}
                </p>
                <h2 className="font-display-bta mt-3 text-[clamp(2.4rem,4.5vw,3.8rem)] leading-[1.06] text-carbon">
                  {despre.mission.title}
                </h2>
              </div>
              <p className="mt-6 font-sans text-xl font-bold leading-relaxed text-carbon sm:text-2xl">
                {despre.mission.body}
              </p>
            </article>

            <article className="relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-navy bg-navy p-8 text-cream shadow-[0_20px_50px_rgba(5,25,59,0.2)] sm:p-11">
              <div
                aria-hidden="true"
                className="bta-ambient-cobalt pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full"
              />
              <div className="relative z-10">
                <p className="font-mono text-xs font-medium text-lime">
                  {despre.vision.tag}
                </p>
                <h2 className="font-display-bta mt-3 text-[clamp(2.4rem,4.5vw,3.8rem)] leading-[1.06] text-pureWhite">
                  {despre.vision.title}
                </h2>
              </div>
              <p className="relative z-10 mt-6 font-sans text-xl font-bold leading-relaxed text-[#f3e6c4] sm:text-2xl">
                {despre.vision.body}
              </p>
            </article>
          </div>
        </div>
      </section>

      <ShutterStripsTransition fromColor="#FFF7DC" toColor="#121212" />

      {/* Carbon Archetypes with Frosted Glass ASCII Live Panel + Attached Frosted Glass Hover Card */}
      <section
        data-header-surface="carbon"
        className="relative z-20 overflow-clip bg-[#121212] py-24 text-cream sm:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-16">
          <p className="font-mono text-xs text-lime sm:text-sm">
            {despre.archetypesTag}
          </p>
          <h2 className="font-display-bta mt-3 text-left text-[clamp(2.8rem,5.6vw,5rem)] leading-[1.06] text-[#f3e6c4]">
            {despre.archetypesTitle}
          </h2>

          <div
            ref={archSectionRef}
            onPointerMove={handleAccordionPointerMove}
            onPointerLeave={() => setHoveredArchIdx(null)}
            className="relative mt-12 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12"
          >
            <div className="flex flex-col justify-between overflow-hidden rounded-[28px] border border-white/[0.16] bg-white/[0.05] p-7 backdrop-blur-md sm:p-8 lg:col-span-5">
              <div className="flex items-center justify-between gap-4 font-mono text-[11px]">
                <span className="text-lime">{activeArch.familyLabel}</span>
                <span className="rounded-full border border-white/20 bg-white/[0.06] px-2.5 py-0.5 text-[10px] font-bold text-[#f3e6c4]/80">
                  ASCII LIVE
                </span>
              </div>

              <div className="relative my-6 flex h-[290px] w-full items-center justify-center sm:h-[320px]">
                {ARCH_SHAPES.map((sh, i) => (
                  <div
                    key={sh}
                    style={{
                      opacity: i === activeArchIdx ? 1 : 0,
                      transform: i === activeArchIdx ? 'scale(1)' : 'scale(0.94)',
                      transition: 'opacity 300ms ease, transform 300ms var(--bta-ease-out)',
                    }}
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    <AsciiObjectCanvas shape={sh} />
                  </div>
                ))}
              </div>

              <div className="border-t border-white/[0.14] pt-4">
                <p className="font-sans text-sm leading-relaxed text-[#f3e6c4]/90 sm:text-[15px]">
                  {activeArch.goal}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3.5 lg:col-span-7">
              {despre.archetypes.map((arch, idx) => {
                const open = idx === activeArchIdx;
                return (
                  <div
                    key={arch.id}
                    className={`rounded-[24px] border transition-colors duration-200 ${
                      open
                        ? 'border-lime/85 bg-lime/[0.07]'
                        : 'border-white/[0.12] bg-white/[0.04] hover:border-white/30'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={open}
                      onMouseEnter={() => setHoveredArchIdx(open ? null : idx)}
                      onMouseLeave={() => setHoveredArchIdx(null)}
                      onClick={() => {
                        setActiveArchIdx(idx);
                        setHoveredArchIdx(null);
                      }}
                      className="flex w-full items-center gap-4 px-6 py-6 text-left sm:px-7"
                    >
                      <span className="font-mono text-xs font-bold text-lime">
                        {`0${idx + 1}`}
                      </span>
                      <span
                        className={`font-display-bta flex-1 text-[clamp(2.2rem,4vw,3.1rem)] leading-[0.95] transition-colors ${
                          open ? 'text-lime' : 'text-[#f3e6c4]/85'
                        }`}
                      >
                        {arch.name}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border font-mono text-base font-bold transition-all duration-200 ${
                          open
                            ? 'border-lime bg-lime text-[#121212]'
                            : 'border-white/25 bg-white/[0.05] text-[#f3e6c4]'
                        }`}
                      >
                        <span
                          className="inline-block transition-transform duration-200"
                          style={{ transform: open ? 'rotate(45deg)' : 'rotate(0deg)' }}
                        >
                          +
                        </span>
                      </span>
                    </button>

                    <div className="bta-grid-accordion" data-open={open ? 'true' : 'false'}>
                      <div>
                        <div className="mx-6 border-t border-white/[0.12] pb-6 pt-5 sm:mx-7">
                          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                              <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#f3e6c4]/55">
                                PROMITE
                              </span>
                              <p className="mt-1.5 font-sans text-sm leading-relaxed text-[#f3e6c4]/90 sm:text-[15px]">
                                {arch.promise}
                              </p>
                            </div>
                            <div>
                              <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#f3e6c4]/55">
                                SUNĂ
                              </span>
                              <p className="mt-1.5 font-sans text-sm leading-relaxed text-[#f3e6c4]/90 sm:text-[15px]">
                                {arch.tone}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              ref={anchorElRef}
              aria-hidden="true"
              style={{
                opacity: hoveredArchIdx !== null ? 1 : 0,
                transition: 'opacity 160ms ease',
              }}
              className="pointer-events-none absolute left-0 top-0 z-30 hidden h-[34px] w-[34px] rounded-full border border-lime/80 lg:block"
            >
              <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime" />
            </div>

            <div
              ref={cardElRef}
              aria-hidden="true"
              style={{
                opacity: hoveredArchIdx !== null ? 1 : 0,
                filter: hoveredArchIdx !== null ? 'blur(0px)' : 'blur(8px)',
                transition: 'opacity 180ms ease, filter 180ms ease',
                backdropFilter: 'blur(14px) saturate(1.5)',
                WebkitBackdropFilter: 'blur(14px) saturate(1.5)',
              }}
              className="pointer-events-none absolute left-0 top-0 z-30 hidden h-[250px] w-[200px] flex-col justify-between overflow-hidden rounded-[20px] border border-lime/70 bg-white/[0.09] p-4 shadow-[0_24px_40px_-8px_rgba(0,0,0,0.55)] will-change-transform lg:flex"
            >
              <p className="font-mono text-[9px] font-bold leading-snug text-lime">
                {hoverArch.familyLabel}
              </p>
              <div className="my-auto flex items-center justify-center">
                <AsciiObjectCanvas shape={hoverShape} mini />
              </div>
              <p className="font-display-bta text-[26px] leading-none text-[#f3e6c4]">
                {hoverArch.name}
              </p>
            </div>
          </div>
        </div>
      </section>

      <ShutterStripsTransition fromColor="#121212" toColor="#FFF7DC" />

      <section
        id="faq"
        aria-labelledby="faq-heading"
        data-header-surface="cream"
        data-surface="light"
        className="relative z-20 bg-cream py-24 text-carbon sm:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-16">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs font-medium text-navy sm:text-sm">
                {despre.faqTag}
              </p>
              <h2
                id="faq-heading"
                className="font-display-bta mt-3 text-left text-[clamp(2.6rem,5vw,4.4rem)] leading-[1.08] text-carbon"
              >
                {despre.faqTitle}
              </h2>

              <div className="mt-8 rounded-[24px] border border-carbon/15 bg-pureWhite/80 p-6">
                <p className="font-mono text-xs text-navy">{'>_ despre ngo'}</p>
                <p className="mt-2 font-sans text-sm leading-relaxed text-carbon/90">
                  {brand.vipCredit}. Află mai multe despre celelalte proiecte educaționale ale organizației.
                </p>
                <a
                  href={brand.vipUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ '--underline-color': '#05193B' } as React.CSSProperties}
                  className="bta-underline-draw mt-4 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-navy hover:text-carbon"
                >
                  <span>Vizitează vipromania.ro</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-6">
                <TallyButton label="Aplică acum · 0 RON" variant="carbonSolid" />
              </div>
            </div>

            <div className="space-y-3.5 lg:col-span-7">
              {despre.faqs.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border bg-pureWhite/90 transition-colors duration-200 ${
                      isOpen
                        ? 'border-navy shadow-[0_12px_30px_rgba(5,25,59,0.08)]'
                        : 'border-carbon/15 hover:border-navy/50'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                    >
                      <span className="font-sans text-base font-bold text-carbon sm:text-lg">
                        {item.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border font-mono text-lg leading-none transition-all duration-200 ${
                          isOpen
                            ? 'border-carbon bg-lime text-carbon'
                            : 'border-carbon/25 text-carbon'
                        }`}
                      >
                        <span
                          className="inline-block transition-transform duration-200"
                          style={{ transform: isOpen ? 'rotate(45deg)' : 'rotate(0deg)' }}
                        >
                          +
                        </span>
                      </span>
                    </button>

                    <div className="bta-grid-accordion" data-open={isOpen ? 'true' : 'false'}>
                      <div>
                        <p className="px-6 pb-6 pr-12 font-sans text-sm leading-relaxed text-carbon/85 sm:text-base">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <NextPageBand pageNumber="03" title="MENTORI & PROIECTE" href="/mentori" />
      <Footer />
    </main>
  );
}
