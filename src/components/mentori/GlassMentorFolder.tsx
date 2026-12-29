'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { MentorItem, siteContent } from '@/data/content';

const DOMAINS = ['TOȚI', 'Engineering', 'Product', 'Startup & VC', 'Business'] as const;

const DOMAIN_METRICS: Record<
  MentorItem['domain'],
  { metrics: [number, number, number, number]; topics: string }
> = {
  Engineering: {
    metrics: [92, 82, 70, 95],
    topics: 'Arhitectură MVP · Stack tehnic · Rapid prototyping',
  },
  Product: {
    metrics: [86, 96, 78, 84],
    topics: 'Problem Discovery · Interviuri utilizatori · Scope MVP',
  },
  'Startup & VC': {
    metrics: [74, 82, 96, 92],
    topics: 'Pitch Deck · Metrici traction · Investitori',
  },
  Business: {
    metrics: [80, 90, 94, 86],
    topics: 'Model de business · Pricing · Go-to-Market',
  },
};

function GlowingBustIcon() {
  return (
    <svg viewBox="0 0 64 78" fill="none" className="h-20 w-16" aria-hidden="true">
      <rect
        x="2"
        y="2"
        width="60"
        height="74"
        rx="10"
        stroke="#e8f59a"
        strokeOpacity="0.8"
        strokeWidth="1.8"
      />
      {/* Horizontal scan-line bust matching `new_mentor_deck_v2.png` */}
      {[
        { y: 15, x1: 26, x2: 38 },
        { y: 19, x1: 23, x2: 41 },
        { y: 23, x1: 21, x2: 43 },
        { y: 27, x1: 21, x2: 43 },
        { y: 31, x1: 22, x2: 42 },
        { y: 35, x1: 24, x2: 40 },
        { y: 39, x1: 26, x2: 38 },
        { y: 44, x1: 27, x2: 37 },
        { y: 49, x1: 22, x2: 42 },
        { y: 53, x1: 16, x2: 48 },
        { y: 57, x1: 13, x2: 51 },
        { y: 61, x1: 12, x2: 52 },
        { y: 65, x1: 12, x2: 52 },
      ].map((bar, i) => (
        <line
          key={i}
          x1={bar.x1}
          y1={bar.y}
          x2={bar.x2}
          y2={bar.y}
          stroke="#f3f8b8"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

/**
 * Updated `bta-draft-3` Mentor Deck Design v2 (`27:318` — `new_mentor_deck_v2.png`):
 * - Two-column warm Cream `#FFF7DC` architectural glass presentation:
 *   Left (`01 // DOSAR MENTORI · SIDEVIEW`): 3D side-view dark metallic file stack behind a
 *     crystal-clear frosted glass front cover (`DOSAR MENTORI`); active mentor file rises tall
 *     with a glowing warm lime/gold edge, `FIȘĂ ACTIVĂ` tab, and glowing line-bust portrait!
 *   Middle: Dotted architectural leader lines bridging directly from the active file to the right glass pane.
 *   Right (`02 // DETALIU FIȘĂ · CLOSE-UP SIDEVIEW`): 3D angled frosted glass spec sheet showing
 *     floating glass pill `FIȘĂ 3D ACTIVĂ · 0X / 06`, raised Name/Role plate, warm translucent
 *     amber `INDEX EXPERTIZĂ` glass card with 3D Lime & Orange vertical bars, raised Quote card,
 *     and `MENTOR VERIFICAT` seal!
 */
export function GlassMentorFolder() {
  const [selectedDomain, setSelectedDomain] = useState<(typeof DOMAINS)[number]>('TOȚI');
  const [activeId, setActiveId] = useState<string>(siteContent.mentors[5]?.id ?? siteContent.mentors[0].id);

  const matchingMentors =
    selectedDomain === 'TOȚI'
      ? siteContent.mentors
      : siteContent.mentors.filter((m) => m.domain === selectedDomain);

  useEffect(() => {
    if (!matchingMentors.some((m) => m.id === activeId) && matchingMentors[0]) {
      setActiveId(matchingMentors[0].id);
    }
  }, [matchingMentors, activeId]);

  const activeIndex = Math.max(
    0,
    matchingMentors.findIndex((m) => m.id === activeId)
  );
  const activeMentor = matchingMentors[activeIndex] ?? siteContent.mentors[0];
  const meta = DOMAIN_METRICS[activeMentor.domain];

  const stepActive = (dir: -1 | 1) => {
    if (!matchingMentors.length) return;
    const next = (activeIndex + dir + matchingMentors.length) % matchingMentors.length;
    setActiveId(matchingMentors[next].id);
  };

  return (
    <div>
      {/* Section Header + Domain Filter Chips */}
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="font-mono text-xs font-medium text-navy">
            {'>_ dosar mentori · mentorat 1-la-1'}
          </p>
          <h2 className="font-display-bta mt-2 text-left text-[clamp(2.4rem,5vw,4.4rem)] leading-[1.08] text-carbon">
            GATA DE MENTORAT 1-LA-1
          </h2>
        </div>

        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filtrează mentorii după domeniu"
        >
          {DOMAINS.map((domain) => {
            const active = selectedDomain === domain;
            return (
              <button
                key={domain}
                type="button"
                onClick={() => setSelectedDomain(domain)}
                className={`rounded-full border px-4 py-2 font-mono text-xs transition-all duration-200 active:scale-95 ${
                  active
                    ? 'border-carbon bg-carbon text-lime shadow-md'
                    : 'border-carbon/25 bg-pureWhite/70 text-carbon hover:border-navy'
                }`}
              >
                {domain}
              </button>
            );
          })}
        </div>
      </div>

      {/* DESKTOP TWO-COLUMN SIDEVIEW GLASS SHOWCASE (`new_mentor_deck_v2.png`) */}
      <div className="relative mt-10 hidden min-h-[590px] grid-cols-12 rounded-[28px] border border-carbon/12 bg-[#fff7dc] p-8 shadow-[0_18px_50px_rgba(26,26,26,0.05)] lg:grid">
        {/* Center vertical divider hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-8 left-1/2 top-8 w-px -translate-x-1/2 bg-carbon/12"
        />

        {/* Dotted Connecting Architectural Leader Lines across Left Active File -> Right Glass Pane */}
        <svg
          viewBox="0 0 1200 560"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        >
          <path
            d="M 326 196 L 442 196 L 732 104 L 784 104"
            stroke="#5a5952"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 4"
          />
          <path
            d="M 326 226 L 468 226 L 728 214 L 792 214"
            stroke="#5a5952"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 4"
          />
          <path
            d="M 326 254 L 464 254 L 734 328 L 936 328"
            stroke="#5a5952"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 4"
          />
          <path
            d="M 326 280 L 444 280 L 732 426 L 800 426"
            stroke="#5a5952"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 4"
          />
          {/* Anchor Dots */}
          {[
            [326, 196],
            [326, 226],
            [326, 254],
            [326, 280],
            [784, 104],
            [792, 214],
            [936, 328],
            [800, 426],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="2.6" fill="#5a5952" fillOpacity="0.65" />
          ))}
        </svg>

        {/* LEFT COLUMN: 01 // DOSAR MENTORI · SIDEVIEW */}
        <div className="relative flex flex-col pr-8 lg:col-span-6">
          <div className="border-b border-carbon/15 pb-3 font-mono text-[11px] font-medium tracking-[0.06em] text-carbon/75">
            01 // DOSAR MENTORI · SIDEVIEW
          </div>

          <div
            className="relative my-auto flex h-[500px] w-full items-center justify-center"
            style={{ perspective: '1800px' }}
          >
            <div
              style={{
                transformStyle: 'preserve-3d',
                transform: 'rotateY(20deg) rotateX(4deg)',
              }}
              className="pointer-events-none relative h-[430px] w-[390px]"
            >
              {/* Dark Matte Metallic Mentor Sheets — true top-left to bottom-right staircase so ALL tabs (01..06) are 100% unoccluded & clickable! */}
              {matchingMentors.map((mentor, idx) => {
                const isActive = mentor.id === activeMentor.id;
                const count = matchingMentors.length;
                const baseX = -56 + idx * 24;
                const baseY = 24 + idx * 22;
                const zPos = 16 + idx * 14;
                const xShift = baseX + (isActive ? 30 : 0);
                const yShift = baseY - (isActive ? 40 : 0);

                return (
                  <div
                    key={mentor.id}
                    style={{
                      transform: `translate3d(${xShift}px, ${yShift}px, ${zPos.toFixed(1)}px)`,
                      transition: 'transform 420ms var(--bta-ease-out), box-shadow 300ms ease',
                    }}
                    className={`pointer-events-none absolute left-12 top-6 h-[272px] w-[248px] rounded-[20px] border ${
                      isActive
                        ? 'border-[#e8f59a] bg-gradient-to-br from-[#2d302a] via-[#1c1d1b] to-[#111211] shadow-[0_0_28px_rgba(198,254,51,0.38),0_26px_54px_rgba(0,0,0,0.34)]'
                        : 'border-white/15 bg-gradient-to-b from-[#232529] to-[#111214] shadow-[0_18px_36px_rgba(0,0,0,0.28)]'
                    }`}
                  >
                    {/* Flush Physical Top-Left Index Tab — compact width guarantees ZERO overlap between adjacent staircase tabs */}
                    <button
                      type="button"
                      onClick={() => setActiveId(mentor.id)}
                      title={`${mentor.name} · ${mentor.domain}`}
                      aria-label={`Selectează mentorul 0${idx + 1}: ${mentor.name} (${mentor.domain})`}
                      aria-pressed={isActive}
                      className={`pointer-events-auto absolute -top-[26px] left-2.5 flex h-[27px] cursor-pointer items-center rounded-t-[10px] border border-b-0 font-mono text-[9.5px] font-bold tracking-[0.04em] transition-colors ${
                        isActive
                          ? 'border-[#e8f59a] bg-gradient-to-b from-[#f0f7be] to-[#d0e65a] px-3 text-[#141512] shadow-[0_0_16px_rgba(198,254,51,0.45)]'
                          : 'w-[46px] justify-center border-white/25 bg-[#1a1c20] text-[#f3e6c4] hover:border-lime hover:bg-carbon hover:text-lime'
                      }`}
                    >
                      {isActive ? 'FIȘĂ ACTIVĂ' : `0${idx + 1}`}
                    </button>

                    {/* Active Sheet Illuminated Bust Portrait & Name (inactive bodies remain sleek & pointer-events-none so back tabs never occlude!) */}
                    {isActive && (
                      <div className="flex h-full flex-col justify-between p-5">
                        <div className="flex items-start gap-3">
                          <GlowingBustIcon />
                          <div className="pt-1">
                            <p className="font-mono text-[9px] font-bold uppercase tracking-wider text-lime">
                              {`0${idx + 1} / 0${count}`}
                            </p>
                            <p className="font-display-bta mt-1 text-2xl leading-none text-[#f3e6c4]">
                              {mentor.name}
                            </p>
                            <p className="mt-1 font-mono text-[9px] text-[#f3e6c4]/65">
                              {mentor.domain}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Crystal-Clear Frosted Glass Front Pocket Cover (`DOSAR MENTORI`) */}
              <div
                style={{
                  transform: 'translate3d(44px, 210px, 118px)',
                  backdropFilter: 'blur(16px) saturate(1.4)',
                  WebkitBackdropFilter: 'blur(16px) saturate(1.4)',
                }}
                className="pointer-events-none absolute left-10 top-6 flex h-[186px] w-[262px] flex-col justify-between rounded-[22px] border border-white/90 bg-gradient-to-br from-white/55 via-[#d8d6ce]/40 to-[#9e9c94]/42 p-5 shadow-[inset_0_1px_2px_rgba(255,255,255,0.92),0_26px_52px_rgba(26,26,26,0.22)]"
              >
                {/* Raised glass pocket tab */}
                <div className="absolute -top-6 left-8 h-6 w-28 rounded-t-[12px] border border-b-0 border-white/85 bg-white/45 backdrop-blur-md" />

                <p className="font-mono text-[8px] font-medium uppercase tracking-[0.06em] text-carbon/65">
                  {'>_ SELECTEAZĂ UN TAB PENTRU FIȘĂ'}
                </p>

                <div>
                  <p className="font-display-bta text-[40px] leading-[0.9] text-pureWhite drop-shadow-[0_2px_10px_rgba(0,0,0,0.25)]">
                    DOSAR MENTORI
                  </p>
                  <p className="mt-1.5 font-mono text-[8.5px] text-carbon/75">
                    {`0${matchingMentors.length} fișiere · engineering · product · startup & vc · business`}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: 02 // DETALIU FIȘĂ · CLOSE-UP SIDEVIEW */}
        <div className="relative flex flex-col pl-8 lg:col-span-6">
          <div className="border-b border-carbon/15 pb-3 font-mono text-[11px] font-medium tracking-[0.06em] text-carbon/75">
            02 // DETALIU FIȘĂ · CLOSE-UP SIDEVIEW
          </div>

          <div
            className="relative my-auto flex h-[500px] w-full items-center justify-center"
            style={{ perspective: '1800px' }}
          >
            {/* 3D Angled Frosted Glass Detail Spec Pane mirroring the Left Folder (`new_mentor_deck_v2.png`) */}
            <div
              key={activeMentor.id}
              style={{
                transformStyle: 'preserve-3d',
                transform: 'rotateY(-15deg) rotateX(3deg)',
                transition: 'transform 420ms var(--bta-ease-out)',
              }}
              className="relative w-[372px]"
            >
              {/* Floating Top Glass Status Pill */}
              <div
                style={{
                  transform: 'translate3d(0, -10px, 32px)',
                  backdropFilter: 'blur(14px)',
                  WebkitBackdropFilter: 'blur(14px)',
                }}
                className="inline-flex items-center rounded-[12px] border border-white/95 bg-white/60 px-4 py-1.5 font-mono text-[11px] font-bold tracking-[0.05em] text-carbon shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_12px_24px_rgba(26,26,26,0.1)]"
              >
                {`FIȘĂ 3D ACTIVĂ · 0${activeIndex + 1} / 0${matchingMentors.length}`}
              </div>

              {/* Base Frosted Glass Spec Sheet Backing Plane — generous vertical spacing so Quote & Seal NEVER collide */}
              <div
                style={{
                  transform: 'translateZ(0px)',
                  backdropFilter: 'blur(16px) saturate(1.3)',
                  WebkitBackdropFilter: 'blur(16px) saturate(1.3)',
                }}
                className="relative mt-2 flex min-h-[422px] w-full flex-col justify-between gap-3.5 rounded-[24px] border-2 border-white/95 bg-gradient-to-br from-white/75 via-[#f4f1e6]/55 to-[#e2dfd2]/55 p-5 pb-12 shadow-[inset_0_2px_4px_rgba(255,255,255,0.95),0_26px_54px_rgba(26,26,26,0.14)]"
              >
                {/* Raised Upper Frosted Glass Identity Card */}
                <div
                  style={{
                    transform: 'translateZ(24px)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                  }}
                  className="rounded-[16px] border border-white/95 bg-white/65 p-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.95),0_10px_22px_rgba(26,26,26,0.08)]"
                >
                  <h3 className="font-display-bta text-[32px] leading-[0.95] text-carbon">
                    {activeMentor.name}
                  </h3>
                  <p className="mt-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-navy">
                    {activeMentor.domain}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-carbon/75">
                    {activeMentor.role} · {activeMentor.company}
                  </p>
                </div>

                {/* Mid-Right Raised Warm Translucent Amber Glass `INDEX EXPERTIZĂ` 3D Bar Card */}
                <div
                  style={{
                    transform: 'translate3d(14px, 0, 44px)',
                    backdropFilter: 'blur(14px)',
                    WebkitBackdropFilter: 'blur(14px)',
                  }}
                  className="ml-auto w-[192px] rounded-[16px] border border-[#f5c79e]/90 bg-gradient-to-br from-[#fde5cd]/80 via-[#f7d4b6]/60 to-[#e8b891]/60 px-4 py-3.5 shadow-[inset_0_1px_2px_rgba(255,255,255,0.85),0_16px_30px_rgba(180,82,24,0.16)]"
                >
                  <p className="font-mono text-[9px] font-bold uppercase tracking-[0.06em] text-carbon/80">
                    INDEX EXPERTIZĂ
                  </p>
                  <div className="mt-2.5 flex h-[50px] items-end gap-2">
                    {meta.metrics.map((v, i) => (
                      <div key={i} className="flex flex-1 flex-col items-center">
                        <span
                          style={{ height: `${Math.round(v * 0.44)}px` }}
                          className={`block w-full rounded-[4px] border border-white/65 shadow-sm ${
                            i === 1
                              ? 'bg-gradient-to-t from-[#d94814] to-[#fd8041]'
                              : 'bg-gradient-to-t from-[#8db816] to-[#d6ff4d]'
                          }`}
                        />
                      </div>
                    ))}
                  </div>
                  <p className="mt-2.5 pb-0.5 font-mono text-[8.5px] font-semibold tracking-wider text-carbon/80">
                    MVP · PROD · GTM · PITCH
                  </p>
                </div>

                {/* Lower-Left Raised Frosted Glass Quote Card */}
                <div
                  style={{
                    transform: 'translate3d(-8px, 0, 32px)',
                    backdropFilter: 'blur(14px)',
                    WebkitBackdropFilter: 'blur(14px)',
                  }}
                  className="w-[270px] rounded-[16px] border border-white/95 bg-white/70 p-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.95),0_14px_26px_rgba(26,26,26,0.1)]"
                >
                  <p className="font-sans text-xs font-semibold leading-relaxed text-carbon">
                    „{activeMentor.quote}”
                  </p>
                  <p className="mt-2 font-mono text-[9px] text-navy">
                    {meta.topics}
                  </p>
                </div>

                {/* Bottom-Right Floating Glass Seal (`MENTOR VERIFICAT`) — clean separation below Quote card */}
                <div
                  style={{
                    transform: 'translateZ(28px)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                  }}
                  className="absolute -bottom-3 right-4 rounded-[10px] border border-white/95 bg-white/85 px-3.5 py-1.5 font-mono text-[9.5px] font-bold tracking-[0.06em] text-carbon shadow-[0_10px_20px_rgba(26,26,26,0.12)]"
                >
                  MENTOR VERIFICAT ✓
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop Deck Controls (`10:1239`) */}
      <div className="mt-6 hidden items-center justify-between gap-4 lg:flex">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => stepActive(-1)}
            aria-label="Mentorul anterior"
            className="grid h-11 w-11 place-items-center rounded-full border border-carbon/25 bg-pureWhite/80 text-carbon transition-all hover:border-carbon hover:bg-carbon hover:text-lime active:scale-95"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => stepActive(1)}
            aria-label="Mentorul următor"
            className="grid h-11 w-11 place-items-center rounded-full border border-carbon/25 bg-pureWhite/80 text-carbon transition-all hover:border-carbon hover:bg-carbon hover:text-lime active:scale-95"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {matchingMentors.map((mentor, idx) => {
            const active = mentor.id === activeMentor.id;
            return (
              <button
                key={mentor.id}
                type="button"
                onClick={() => setActiveId(mentor.id)}
                className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] transition-colors ${
                  active
                    ? 'border-carbon bg-carbon font-bold text-lime'
                    : 'border-carbon/20 bg-pureWhite/70 text-carbon hover:border-navy'
                }`}
              >
                {`0${idx + 1} · ${mentor.name.replace(/[\[\]]/g, '')}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* MOBILE / TABLET (< lg): Clean Tappable Glass Spec Stack */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:hidden">
        {matchingMentors.map((mentor, idx) => {
          const info = DOMAIN_METRICS[mentor.domain];
          return (
            <article
              key={mentor.id}
              className="rounded-[22px] border border-carbon/15 bg-pureWhite/85 p-5 text-carbon shadow-md"
            >
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="rounded-full bg-carbon px-2.5 py-0.5 font-bold text-lime">
                  {mentor.domain}
                </span>
                <span className="text-carbon/55">{`FIȘĂ 0${idx + 1} / 0${matchingMentors.length}`}</span>
              </div>
              <h3 className="font-display-bta mt-3 text-3xl leading-none text-carbon">
                {mentor.name}
              </h3>
              <p className="mt-1 font-mono text-xs text-navy">
                {mentor.role} · {mentor.company}
              </p>
              <p className="mt-3 font-sans text-sm leading-relaxed text-carbon/85">
                „{mentor.quote}”
              </p>
              <p className="mt-3 border-t border-carbon/10 pt-2.5 font-mono text-[10px] text-carbon/70">
                {info.topics}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
