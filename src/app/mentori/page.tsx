'use client';

import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { siteContent } from '@/data/content';
import { ConstellationCanvas } from '@/components/motion/ConstellationCanvas';
import { StackedSheetTransition } from '@/components/motion/StackedSheetTransition';
import { GlassMentorFolder } from '@/components/mentori/GlassMentorFolder';
import { PartnersGlassBand } from '@/components/mentori/PartnersGlassBand';
import { AsciiProgressBar } from '@/components/mentori/AsciiProgressBar';
import { StripDisplayWord } from '@/components/motion/StripDisplayWord';
import { NextPageBand } from '@/components/motion/NextPageBand';
import { Footer } from '@/components/Footer';

const PROJECT_META = [
  { stage: 'MVP', members: 4, progress: 70, result: '20 testeri activi în campus · demo live' },
  { stage: 'PITCH', members: 4, progress: 100, result: 'Prezentat pe scenă la Demo Day · 3 piloți B2B' },
  { stage: 'VALIDARE', members: 3, progress: 80, result: '18 interviuri cu utilizatori · model abonament' },
  { stage: 'PITCH', members: 5, progress: 90, result: '3 iterații live · feedback juriu VC' },
] as const;

/**
 * Exact Updated `bta-draft-3` Proposal 03 · Mentori (`steps/485/output.txt` order):
 * 1. Dark Constellation Hero (`ECOSISTEMUL BTA`)
 * 2. Stacked-sheet transition -> Cream `Mentor Deck design v2` (`27:318` — sideview glass folder + close-up glass spec sheet!)
 * 3. Stacked-sheet transition -> Deep Navy `Parteneri` (`34:336` — glowing cyan/lime orbs behind frosted glass logo bar!)
 * 4. Dark `Projects` (`DE LA IDEE LA DEMO`) horizontal rail with animated ASCII progress bars
 * 5. Expanding Lime `NextPageBand` (`04 ECHIPA BTA`) -> ASCII Ocean Footer
 */
export default function MentoriPage() {
  const projectsRef = useRef<HTMLDivElement | null>(null);
  const [featuredIdx, setFeaturedIdx] = useState(1);

  const scrollProjects = (dir: -1 | 1) => {
    projectsRef.current?.scrollBy({ left: dir * 420, behavior: 'smooth' });
  };

  return (
    <main className="overflow-x-clip bg-[#121212]">
      {/* 1. Dark Constellation Hero */}
      <section
        data-header-surface="carbon"
        className="relative z-20 overflow-clip bg-[#121212] pb-20 pt-32 text-cream sm:pb-28 sm:pt-40"
      >
        <ConstellationCanvas />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-16">
          <p className="font-mono text-xs text-lime sm:text-sm">
            {'>_ mentori, proiecte & parteneri'}
          </p>
          <StripDisplayWord
            as="h1"
            immediate
            text="ECOSISTEMUL BTA"
            accentWord="BTA"
            accentClassName="text-lime"
            className="font-display-bta mt-3 text-left text-[clamp(3.2rem,8vw,6.8rem)] leading-[1.08] text-[#f3e6c4]"
          />
          <p className="mt-5 max-w-2xl font-sans text-lg leading-relaxed text-[#f3e6c4]/85">
            Oamenii din industrie care oferă feedback aplicat, prototipurile construite de echipe și partenerii care susțin ediția [2026].
          </p>
        </div>
      </section>

      <StackedSheetTransition
        underBg="#121212"
        backSheetColor="#C6FE33"
        midSheetColor="#FD6021"
        frontSheetColor="#FFF7DC"
      />

      {/* 2. Cream `Mentor Deck design v2` (`27:318`) */}
      <section
        data-header-surface="cream"
        data-surface="light"
        className="relative z-20 bg-cream pb-24 pt-10 text-carbon sm:pb-32 sm:pt-14"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-16">
          <GlassMentorFolder />
        </div>
      </section>

      <StackedSheetTransition
        underBg="#FFF7DC"
        backSheetColor="#C6FE33"
        midSheetColor="#00C6FF"
        frontSheetColor="#05193B"
      />

      {/* 3. Deep Navy `Parteneri` (`34:336` — Frosted Glass Logo Bar over Cyan & Lime Orbs) */}
      <PartnersGlassBand />

      {/* 4. Dark `DE LA IDEE LA DEMO` Horizontal Project Rail with Animated ASCII Progress Bars */}
      <section
        data-header-surface="carbon"
        className="relative z-20 bg-[#121212] py-24 text-cream sm:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-16">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="font-mono text-xs text-lime">
                {'>_ proiecte reale · 3 săptămâni'}
              </p>
              <h2 className="font-display-bta mt-2 text-left text-[clamp(2.6rem,5.4vw,4.6rem)] leading-[1.08] text-[#f3e6c4]">
                DE LA IDEE LA <span className="text-lime">DEMO</span>
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollProjects(-1)}
                aria-label="Proiectul anterior"
                className="grid h-11 w-11 place-items-center rounded-full border border-cream/25 text-cream transition-all duration-200 hover:border-lime hover:bg-lime hover:text-[#121212] active:scale-95"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollProjects(1)}
                aria-label="Proiectul următor"
                className="grid h-11 w-11 place-items-center rounded-full border border-cream/25 text-cream transition-all duration-200 hover:border-lime hover:bg-lime hover:text-[#121212] active:scale-95"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            ref={projectsRef}
            className="bta-no-scrollbar mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4"
          >
            {siteContent.projects.map((proj, idx) => {
              const meta = PROJECT_META[idx] ?? PROJECT_META[0];
              const isHighlighted = idx === featuredIdx;

              return (
                <article
                  key={proj.id}
                  onMouseEnter={() => setFeaturedIdx(idx)}
                  onClick={() => setFeaturedIdx(idx)}
                  className={`flex w-[86vw] max-w-[430px] shrink-0 cursor-pointer snap-start flex-col justify-between rounded-[26px] border p-7 transition-all duration-300 ${
                    isHighlighted
                      ? 'border-lime bg-lime text-[#121212] shadow-[0_24px_56px_rgba(198,244,50,0.2)]'
                      : 'border-white/15 bg-white/[0.04] text-[#f3e6c4] hover:border-lime/60'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className={isHighlighted ? 'font-bold text-[#121212]' : 'text-cream/60'}>
                        {`0${idx + 1} / 0${siteContent.projects.length}`}
                      </span>
                      <span
                        className={`rounded-full px-3 py-0.5 text-[10px] font-bold tracking-wider ${
                          isHighlighted
                            ? 'bg-[#121212] text-lime'
                            : 'border border-lime/40 bg-lime/10 text-lime'
                        }`}
                      >
                        {meta.stage}
                      </span>
                    </div>

                    <h3
                      className={`font-display-bta mt-5 text-4xl leading-[0.98] ${
                        isHighlighted ? 'text-[#121212]' : 'text-pureWhite'
                      }`}
                    >
                      {proj.title}
                    </h3>

                    <p
                      className={`mt-2 font-mono text-[11px] uppercase tracking-wider ${
                        isHighlighted ? 'text-[#121212]/75' : 'text-lime/80'
                      }`}
                    >
                      {`${proj.domain} · ${meta.members} MEMBRI`}
                    </p>

                    <p
                      className={`mt-4 font-sans text-sm leading-relaxed ${
                        isHighlighted ? 'text-[#121212]/85' : 'text-[#f3e6c4]/80'
                      }`}
                    >
                      {proj.summary}
                    </p>
                  </div>

                  <div
                    className={`mt-7 space-y-3 border-t pt-5 ${
                      isHighlighted ? 'border-[#121212]/20' : 'border-white/12'
                    }`}
                  >
                    <AsciiProgressBar percent={meta.progress} highlighted={isHighlighted} />

                    <p
                      className={`font-mono text-[10px] tracking-[0.04em] ${
                        isHighlighted ? 'text-[#121212]/70' : 'text-cream/55'
                      }`}
                    >
                      IDEE → MVP → VALIDARE → PITCH
                    </p>

                    <p
                      className={`font-sans text-xs font-semibold ${
                        isHighlighted ? 'text-[#121212]' : 'text-pureWhite'
                      }`}
                    >
                      {`↳ ${meta.result}`}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <NextPageBand pageNumber="04" title="ECHIPA BTA" href="/echipa" />
      <Footer />
    </main>
  );
}
