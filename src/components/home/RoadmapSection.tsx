'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check } from 'lucide-react';
import { siteContent } from '@/data/content';
import { useSceneStore } from '@/store/useSceneStore';

gsap.registerPlugin(ScrollTrigger);

const CURVE_D =
  'M 40 88 C 165 88, 215 24, 325 24 C 455 24, 515 104, 640 104 C 770 104, 835 30, 960 30 C 1065 30, 1110 74, 1160 74';

const NODE_FRACTIONS = [0.0, 0.25, 0.5, 0.75, 1.0] as const;

/**
 * Updated `bta-draft-3` Proposal 01 · Timeline (`29:324` — `new_timeline.png`):
 * - Deep Navy `#05193B` canvas with sweeping geometric dark-blue curves.
 * - Top header: `>_ bta timeline` + `TRASEUL TĂU` left; frosted glass `TERMEN LIMITĂ · [DD LUNA 2026]` + Lime `0X / 05` pill right.
 * - Dotted curved flight path with glowing Lime completed contrail + translucent glowing **3D glass airplane**
 *   flying directly along `getPointAtLength(p)` (rotated along the curve tangent!) + `STOP 04` badge & vertical dotted drop-line!
 * - 5 frosted-glass rounded stage cards (`00 ÎNSCRIERI` .. `DEMO DAY`) where the active stage glows solid Lime with outer aura.
 * - Single wide frosted-glass detail card (`bg-white/[0.06] border-white/[0.18] backdrop-blur-md rounded-[22px]`) with Lime checkmarks.
 */
export function RoadmapSection() {
  const { roadmap } = siteContent.home;
  const steps = roadmap.steps;

  const sectionRef = useRef<HTMLElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  // Start on S01 (index 1) on initial visual load just like `new_timeline.png` when un-scrolled, updating on scroll/click
  const [activeIdx, setActiveIdx] = useState(1);
  const [plane, setPlane] = useState({ x: 325, y: 24, angle: -8 });
  const [nodePts, setNodePts] = useState<Array<{ x: number; y: number }>>([
    { x: 40, y: 88 },
    { x: 325, y: 24 },
    { x: 640, y: 104 },
    { x: 960, y: 30 },
    { x: 1160, y: 74 },
  ]);

  const svgMetricsRef = useRef<{ docLeft: number; docTop: number; w: number; h: number }>({
    docLeft: 0,
    docTop: 0,
    w: 1200,
    h: 140,
  });

  const measureSvg = useCallback(() => {
    const svg = svgRef.current;
    const pathEl = pathRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    svgMetricsRef.current = {
      docLeft: rect.left,
      docTop: rect.top + window.scrollY,
      w: Math.max(1, rect.width),
      h: Math.max(1, rect.height),
    };
    if (pathEl) {
      const total = pathEl.getTotalLength();
      setNodePts(
        NODE_FRACTIONS.map((f) => {
          const p = pathEl.getPointAtLength(total * f);
          return { x: p.x, y: p.y };
        })
      );
    }
  }, []);

  const syncFlightAt = useCallback((ratio: number) => {
    const pathEl = pathRef.current;
    if (!pathEl) return;
    const totalLen = pathEl.getTotalLength();
    const p = Math.max(0.01, Math.min(0.99, ratio));

    pathEl.style.strokeDasharray = `${totalLen}`;
    pathEl.style.strokeDashoffset = `${totalLen * (1 - p)}`;

    const pt = pathEl.getPointAtLength(totalLen * p);
    const ptAhead = pathEl.getPointAtLength(Math.min(totalLen, totalLen * p + 6));
    const angle = (Math.atan2(ptAhead.y - pt.y, ptAhead.x - pt.x) * 180) / Math.PI;
    setPlane({ x: pt.x, y: pt.y, angle });

    // Sync Stop 04 Waterfall Sphere slightly behind the glass airplane tail so both airplane & crystal orb shine cleanly
    const m = svgMetricsRef.current;
    const docX = m.docLeft + (Math.max(20, pt.x - 36) / 1200) * m.w;
    const docY = m.docTop + (pt.y / 140) * m.h;
    useSceneStore.getState().setWaterfallBead({ active: true, docX, docY });
  }, []);

  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;

    measureSvg();
    syncFlightAt(0.25);

    const onResize = () => {
      measureSvg();
      syncFlightAt(NODE_FRACTIONS[activeIdx] ?? 0.25);
    };
    window.addEventListener('resize', onResize, { passive: true });
    ScrollTrigger.addEventListener('refresh', measureSvg);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      return () => {
        window.removeEventListener('resize', onResize);
        ScrollTrigger.removeEventListener('refresh', measureSvg);
      };
    }

    const st = ScrollTrigger.create({
      trigger: sec,
      start: 'top 65%',
      end: 'bottom 45%',
      scrub: 0.35,
      onUpdate: (self) => {
        const prog = self.progress;
        syncFlightAt(prog);
        const idx = Math.min(steps.length - 1, Math.floor(prog * steps.length * 0.999));
        setActiveIdx((prev) => (prev === idx ? prev : idx));
      },
    });

    return () => {
      st.kill();
      window.removeEventListener('resize', onResize);
      ScrollTrigger.removeEventListener('refresh', measureSvg);
      useSceneStore.getState().setWaterfallBead({ active: false, docX: 0, docY: 0 });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measureSvg, syncFlightAt, steps.length]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const items = panel.querySelectorAll<HTMLElement>('[data-rm-anim]');
    const ctx = gsap.context(() => {
      gsap.fromTo(
        items,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.4, stagger: 0.045, ease: 'power3.out', overwrite: 'auto' }
      );
    }, panel);
    return () => ctx.revert();
  }, [activeIdx]);

  const selectStage = (idx: number) => {
    setActiveIdx(idx);
    measureSvg();
    syncFlightAt(NODE_FRACTIONS[idx] ?? 0.25);
  };

  const active = steps[activeIdx] ?? steps[0];

  return (
    <section
      ref={sectionRef}
      id="roadmap"
      data-header-surface="navy"
      className="relative z-20 overflow-clip bg-[#061c42] py-24 text-cream sm:py-32"
    >
      {/* Sweeping geometric dark-navy wave layers matching `new_timeline.png` */}
      <svg
        viewBox="0 0 1440 840"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <path
          d="M-120 560 C 320 260, 720 680, 1560 120 L 1560 840 L -120 840 Z"
          fill="#0b2a5e"
          fillOpacity="0.45"
        />
        <path
          d="M 280 -80 C 580 280, 920 120, 1340 880 L -120 880 L -120 -80 Z"
          fill="#04132e"
          fillOpacity="0.42"
        />
        <ellipse cx="1050" cy="240" rx="420" ry="260" fill="#174999" fillOpacity="0.22" />
      </svg>

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-16">
        {/* Top Row: `>_ bta timeline` + `TRASEUL TĂU` left; Frosted Deadline Pill right */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs font-medium text-lime sm:text-sm">
              {roadmap.eyebrow}
            </p>
            <h2 className="font-display-bta mt-2 text-left text-[clamp(3.2rem,6.8vw,5.8rem)] leading-[1.02] text-pureWhite">
              TRASEUL <span className="text-lime">TĂU</span>
            </h2>
          </div>

          <div
            style={{
              backdropFilter: 'blur(14px)',
              WebkitBackdropFilter: 'blur(14px)',
            }}
            className="inline-flex items-center gap-4 self-start rounded-xl border border-white/20 bg-white/[0.06] px-4 py-2.5 lg:self-auto"
          >
            <span className="font-mono text-[11px] font-medium tracking-[0.04em] text-cream/90">
              {roadmap.deadlinePlaceholder}
            </span>
            <span className="rounded-md bg-lime px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#0b192e] tabular-nums">
              {`0${activeIdx + 1} / 0${steps.length}`}
            </span>
          </div>
        </div>

        {/* Stop 04 Curved Flight Path + Translucent Glowing Glass 3D Airplane */}
        <div
          data-waterfall-stop="4"
          data-waterfall-size="28"
          className="relative mt-10 sm:mt-12"
        >
          <svg
            ref={svgRef}
            viewBox="0 0 1200 140"
            fill="none"
            className="h-28 w-full overflow-visible sm:h-36"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="glassPlaneBody" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
                <stop offset="45%" stopColor="#9cd6ff" stopOpacity="0.62" />
                <stop offset="100%" stopColor="#c6fe33" stopOpacity="0.45" />
              </linearGradient>
              <filter id="limeGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Full Dotted Flight Path */}
            <path
              d={CURVE_D}
              stroke="rgba(255, 247, 220, 0.3)"
              strokeWidth="2"
              strokeDasharray="5 7"
              strokeLinecap="round"
            />

            {/* Glowing Completed Lime Contrail Path */}
            <path
              ref={pathRef}
              d={CURVE_D}
              stroke="#C6FE33"
              strokeWidth="3.5"
              strokeLinecap="round"
              filter="url(#limeGlow)"
            />

            {/* Vertical Dotted Drop-Line down from airplane to active stage tab */}
            <line
              x1={plane.x}
              y1={plane.y + 18}
              x2={plane.x + 14}
              y2={142}
              stroke="#C6FE33"
              strokeOpacity="0.65"
              strokeWidth="1.6"
              strokeDasharray="4 6"
            />

            {/* Stage Waypoint Nodes */}
            {nodePts.map((pt, i) => {
              const isStart = i === 0;
              const isPassed = i <= activeIdx;
              return (
                <g
                  key={steps[i]?.id ?? i}
                  onClick={() => selectStage(i)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isStart ? 6.5 : 5.5}
                    fill={isStart ? '#C6FE33' : isPassed ? '#0b2a5e' : '#061c42'}
                    stroke={isPassed ? '#C6FE33' : 'rgba(255,247,220,0.65)'}
                    strokeWidth="2"
                    filter={isStart ? 'url(#limeGlow)' : undefined}
                  />
                </g>
              );
            })}

            {/* Translucent Glowing Glass 3D Airplane flying along the curve (`new_timeline.png`) */}
            <g transform={`translate(${plane.x.toFixed(1)}, ${plane.y.toFixed(1)})`}>
              {/* Translucent Glass Airplane silhouette rotated along curve tangent */}
              <g transform={`rotate(${plane.angle.toFixed(1)}) scale(1.25)`}>
                {/* Subtle luminous cyan/lime aura behind aircraft */}
                <ellipse cx="0" cy="0" rx="34" ry="18" fill="#70b8ff" fillOpacity="0.22" filter="url(#limeGlow)" />
                {/* Far wing */}
                <path
                  d="M-4 -4 L-16 -24 L-7 -24 L9 -4 Z"
                  fill="url(#glassPlaneBody)"
                  fillOpacity="0.72"
                  stroke="#ffffff"
                  strokeOpacity="0.7"
                  strokeWidth="0.9"
                />
                {/* Tail fin */}
                <path
                  d="M-24 -2 L-34 -16 L-26 -16 L-15 -2 Z"
                  fill="url(#glassPlaneBody)"
                  fillOpacity="0.7"
                  stroke="#ffffff"
                  strokeOpacity="0.7"
                  strokeWidth="0.9"
                />
                {/* Sleek glass fuselage */}
                <path
                  d="M-30 0 C-24 -6, 12 -7, 30 0 C33 1.5, 31 5, 24 6 C8 8, -20 6, -30 3 Z"
                  fill="url(#glassPlaneBody)"
                  stroke="#ffffff"
                  strokeOpacity="0.9"
                  strokeWidth="1.2"
                />
                {/* Near wing */}
                <path
                  d="M-2 3 L-18 25 L-7 25 L12 4 Z"
                  fill="url(#glassPlaneBody)"
                  fillOpacity="0.88"
                  stroke="#ffffff"
                  strokeOpacity="0.85"
                  strokeWidth="1"
                />
                {/* Cockpit glass specular streak */}
                <path
                  d="M16 -2.5 L25 -0.8 L22 1.5 L14 0.5 Z"
                  fill="#c6fe33"
                  fillOpacity="0.8"
                />
              </g>

              {/* Floating `STOP 04` Pill cleanly separated below/ahead of aircraft */}
              <g transform="translate(22, 32)">
                <rect
                  x="0"
                  y="0"
                  width="54"
                  height="19"
                  rx="9.5"
                  fill="#061c42"
                  fillOpacity="0.88"
                  stroke="rgba(255,255,255,0.48)"
                  strokeWidth="1"
                />
                <text
                  x="27"
                  y="12.5"
                  textAnchor="middle"
                  fill="#FFF7DC"
                  fontSize="8.5"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  STOP 04
                </text>
              </g>
            </g>
          </svg>
        </div>

        {/* 5 Frosted-Glass Rounded Stage Cards (Active = Solid Glowing Lime!) */}
        <div
          role="tablist"
          aria-label="Etapele Business Tech Academy"
          className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5"
        >
          {steps.map((step, idx) => {
            const selected = idx === activeIdx;
            return (
              <button
                key={step.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => selectStage(idx)}
                style={
                  selected
                    ? undefined
                    : {
                        backdropFilter: 'blur(14px)',
                        WebkitBackdropFilter: 'blur(14px)',
                      }
                }
                className={`flex flex-col items-start rounded-2xl border px-4 py-4 text-left transition-all duration-300 ${
                  selected
                    ? 'border-lime bg-lime text-[#0b192e] shadow-[0_0_38px_rgba(198,254,51,0.52)]'
                    : 'border-white/20 bg-white/[0.06] text-pureWhite hover:border-lime/60 hover:bg-white/[0.11]'
                }`}
              >
                <span
                  className={`font-mono text-[10px] font-bold ${
                    selected ? 'text-[#0b192e]/80' : 'text-cream/65'
                  }`}
                >
                  {step.code}
                </span>
                <span
                  className={`font-display-bta mt-1 text-xl leading-none sm:text-2xl ${
                    selected ? 'text-[#0b192e]' : 'text-pureWhite'
                  }`}
                >
                  {step.weekLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Single Wide Frosted-Glass Detail Card matching `new_timeline.png` */}
        <div
          ref={panelRef}
          role="tabpanel"
          style={{
            backdropFilter: 'blur(18px) saturate(1.35)',
            WebkitBackdropFilter: 'blur(18px) saturate(1.35)',
          }}
          className="mt-6 grid grid-cols-1 gap-8 rounded-[22px] border border-white/22 bg-white/[0.07] p-7 shadow-[0_24px_60px_rgba(0,0,0,0.28)] sm:p-10 lg:grid-cols-12"
        >
          <div className="lg:col-span-7">
            <span
              data-rm-anim
              className="inline-block rounded-md bg-lime px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#0b192e]"
            >
              {active.code} · {active.weekLabel}
            </span>

            <h3
              data-rm-anim
              className="font-display-bta mt-4 text-left text-[clamp(2.4rem,4.4vw,3.6rem)] leading-[1.06] text-pureWhite"
            >
              {active.title}
            </h3>

            <p
              data-rm-anim
              className="mt-3 max-w-xl font-sans text-base leading-relaxed text-cream/85 sm:text-lg"
            >
              {active.subtitle}
            </p>
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-white/15 lg:pl-8">
            <p className="font-mono text-xs font-medium text-lime">
              {'>_ ce faci concret'}
            </p>
            <ul className="mt-4 space-y-3.5">
              {active.checkpoints.map((cp) => (
                <li key={cp} data-rm-anim className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-lime text-[#0b192e]">
                    <Check className="h-3.5 w-3.5 stroke-[2.8]" aria-hidden="true" />
                  </span>
                  <span className="font-sans text-sm leading-relaxed text-pureWhite/95 sm:text-base">
                    {cp}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
