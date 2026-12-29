'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import { siteContent } from '@/data/content';
import { useSceneStore } from '@/store/useSceneStore';
import { TallyButton } from '@/components/TallyButton';
import { ScrollBadge } from '@/components/motion/ScrollBadge';

/**
 * `bta-draft-3` Hero V2 (`29:333` — `new_hero_v2.png`):
 * - Dark `#080a09` surface with subtle vertical grid lines + drifting olive/lime (top-right) & ember (bottom-left) glows.
 * - Top HUD row: pulsing `>_ 3 săptămâni · Gratuit · Ediția [2026]` pill left, `TRAGE SFERA 3D PENTRU REFRACȚIE LIVE (←) (→)` right.
 * - Left-aligned giant display headline (`AI COD. / ÎȚI LIPSEȘTE / BUSINESSUL.` with hollow Lime echo outlines behind `BUSINESSUL.`)
 *   sitting at `z-[25]` so the right-third reflective & chromatic-refractive 3D sphere (`z-[35]`) overlaps & refracts its right edge!
 * - Bottom row: full BTA subtitle + 3 meta specs left; Lime `ÎNSCRIE-TE`, bordered `VEZI PROGRAMUL ↓`, hairline & rotating `ScrollBadge` right!
 */
export function HeroSection() {
  const { hero } = siteContent.home;
  const preloaderDone = useSceneStore((s) => s.preloaderDone);

  const sectionRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const lastPtrRef = useRef<{ x: number; y: number } | null>(null);
  const revealedRef = useRef(false);

  const [dragging, setDragging] = useState(false);
  const [auroraPaused, setAuroraPaused] = useState(false);

  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    const io = new IntersectionObserver(
      (entries) => setAuroraPaused(!(entries[0]?.isIntersecting ?? true)),
      { threshold: 0.02 }
    );
    io.observe(sec);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const root = contentRef.current;
    if (!root || !preloaderDone || revealedRef.current) return;
    revealedRef.current = true;

    const lines = root.querySelectorAll<HTMLElement>('[data-hero-line]');
    const meta = root.querySelectorAll<HTMLElement>('[data-hero-meta]');

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set([lines, meta], { yPercent: 0, y: 0, opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        lines,
        { yPercent: 108, opacity: 0.001 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );

      gsap.fromTo(
        meta,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          delay: 0.24,
          stagger: 0.07,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }, root);

    return () => ctx.revert();
  }, [preloaderDone]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      window.dispatchEvent(new Event('bta-refresh-waterfall'));
    }, 120);
    return () => window.clearTimeout(id);
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDragging(true);
    lastPtrRef.current = { x: e.clientX, y: e.clientY };
    useSceneStore.getState().pushOrbDrag(0, 0, true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const prev = lastPtrRef.current;
    if (!prev) return;
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    lastPtrRef.current = { x: e.clientX, y: e.clientY };
    useSceneStore.getState().pushOrbDrag(dx, dy, true);
  };

  const onPointerUp = () => {
    lastPtrRef.current = null;
    setDragging(false);
    useSceneStore.getState().pushOrbDrag(0, 0, false);
  };

  const scrollToProgram = () => {
    const el = document.getElementById('program');
    if (el) useSceneStore.getState().lenis?.scrollTo(el, { offset: -24 });
  };

  const scrollToOverview = () => {
    const el = document.getElementById('despre');
    if (el) useSceneStore.getState().lenis?.scrollTo(el, { offset: -24 });
  };

  return (
    <section
      ref={sectionRef}
      id="acasa"
      data-header-surface="carbon"
      data-aurora-paused={auroraPaused ? 'true' : 'false'}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-clip bg-[#080a09] text-cream"
    >
      {/* Background: subtle vertical technical grid + drifting Lime & Ember studio glows (z-[10]) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[10] overflow-hidden"
      >
        <div
          className="absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,247,220,1) 1px, transparent 1px)',
            backgroundSize: '96px 100%',
          }}
        />
        <div
          className="bta-aurora-3 absolute -right-[6vw] -top-[8vh] h-[560px] w-[620px] rounded-full opacity-55"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(164, 214, 34, 0.44) 0%, rgba(78, 108, 16, 0.16) 50%, rgba(8,10,9,0) 74%)',
            filter: 'blur(95px)',
          }}
        />
        <div
          className="bta-aurora-2 absolute -bottom-[12vh] -left-[6vw] h-[480px] w-[540px] rounded-full opacity-45"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(240, 82, 43, 0.42) 0%, rgba(140, 42, 16, 0.14) 50%, rgba(8,10,9,0) 74%)',
            filter: 'blur(98px)',
          }}
        />
      </div>

      {/* Stop 01 Right-Third Anchor & Drag Hit Zone for the Reflective 3D Glass Swirl Sphere */}
      <div
        data-waterfall-stop="1"
        data-waterfall-size="510"
        role="application"
        aria-label="Sferă 3D din sticlă Business Tech Academy — apasă și trage pentru refracție live"
        data-cursor="drag"
        data-cursor-label="drag"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={`absolute right-[2%] top-[47%] z-[42] h-[250px] w-[250px] -translate-y-1/2 select-none rounded-full touch-pan-y sm:right-[5%] sm:h-[380px] sm:w-[380px] lg:right-[9%] lg:top-[48%] lg:h-[510px] lg:w-[510px] ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      />

      <div
        ref={contentRef}
        className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-4 pb-10 pt-24 sm:px-6 md:px-10 md:pb-14 md:pt-28"
      >
        {/* Top HUD Strip (z-[40] above sphere) */}
        <div className="relative z-[40] flex flex-wrap items-center justify-between gap-4">
          <div
            data-hero-meta
            className="inline-flex items-center gap-2.5 rounded-full border border-cream/20 bg-pureBlack/55 px-4 py-1.5 backdrop-blur-sm"
          >
            <span className="relative flex h-2.5 w-2.5 items-center justify-center" aria-hidden="true">
              <span className="bta-pulse-ring absolute inset-0 rounded-full bg-lime/70" />
              <span className="relative h-1.5 w-1.5 rounded-full bg-lime" />
            </span>
            <span className="bta-shimmer-text font-mono text-xs text-lime">
              {hero.eyebrow}
            </span>
          </div>

          <div data-hero-meta className="flex items-center gap-3">
            <span className="hidden font-mono text-[11px] uppercase tracking-wider text-cream/65 md:inline">
              {hero.dragHint}
            </span>
            <button
              type="button"
              onClick={() => useSceneStore.getState().triggerOrbSpin(-1)}
              aria-label="Rotește sfera 3D spre stânga"
              className="grid h-10 w-10 place-items-center rounded-full border border-cream/45 bg-pureBlack/45 text-cream backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:border-lime hover:bg-lime hover:text-[#080a09] focus-visible:bg-lime focus-visible:text-[#080a09] active:scale-95"
            >
              <ArrowLeft className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => useSceneStore.getState().triggerOrbSpin(1)}
              aria-label="Rotește sfera 3D spre dreapta"
              className="grid h-10 w-10 place-items-center rounded-full border border-cream/45 bg-pureBlack/45 text-cream backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:border-lime hover:bg-lime hover:text-[#080a09] focus-visible:bg-lime focus-visible:text-[#080a09] active:scale-95"
            >
              <ArrowRight className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Giant Left-Aligned Headline (`z-[25]` so right-third reflective 3D sphere at `z-[35]` overlaps & refracts its edge!) */}
        <div className="relative z-[25] my-auto py-6 sm:py-8">
          <h1
            aria-label={hero.srHeadline}
            className="font-display-bta pointer-events-none flex flex-col items-start text-[clamp(4.4rem,11.6vw,10.6rem)] font-extrabold leading-[0.95] tracking-[-0.015em]"
          >
            <span className="block overflow-hidden py-[0.03em]">
              <span data-hero-line className="block text-cream will-change-transform">
                AI COD.
              </span>
            </span>
            <span className="block overflow-hidden py-[0.03em]">
              <span data-hero-line className="block text-cream will-change-transform">
                ÎȚI LIPSEȘTE
              </span>
            </span>
            <span className="relative block overflow-visible py-[0.03em]">
              {/* Subtle hollow Lime echo trails matching Hero V2 */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -left-2.5 top-0 select-none text-transparent opacity-30"
                style={{ WebkitTextStroke: '1.5px #C6FE33' }}
              >
                BUSINESSUL.
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -left-1.5 top-0 select-none text-transparent opacity-50"
                style={{ WebkitTextStroke: '1.5px #C6FE33' }}
              >
                BUSINESSUL.
              </span>
              <span data-hero-line className="relative block text-lime will-change-transform">
                BUSINESSUL.
              </span>
            </span>
          </h1>
        </div>

        {/* Bottom HUD Row (`z-[40]` crisp above sphere) */}
        <div
          data-hero-meta
          className="relative z-[40] grid grid-cols-1 items-end gap-6 lg:grid-cols-12"
        >
          <div className="lg:col-span-5">
            <p className="max-w-md font-sans text-sm font-medium leading-relaxed text-cream/90 sm:text-base">
              {hero.subtitle}
            </p>
            <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 font-mono text-[10.5px] uppercase tracking-wider text-cream/70">
              {hero.metaItems.map((m) => (
                <span key={m.label}>
                  <span className="text-lime">{m.label}:</span> {m.value}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 lg:col-span-7 lg:flex-nowrap lg:justify-end">
            <TallyButton
              label={hero.primaryCta}
              variant="limeSolid"
              className="shrink-0"
            />
            <button
              type="button"
              onClick={scrollToProgram}
              className="bta-btn-ovra shrink-0 rounded-lg border-cream/45 bg-pureBlack/55 px-5 py-3 font-mono text-xs uppercase tracking-wider text-cream backdrop-blur-sm hover:border-lime hover:bg-lime hover:text-carbon sm:py-3.5 sm:text-sm"
            >
              <span>{hero.secondaryCta}</span>
              <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>

            <span
              aria-hidden="true"
              className="hidden h-px flex-1 bg-cream/30 xl:block"
            />

            <div className="hidden sm:block">
              <ScrollBadge onClick={scrollToOverview} size={106} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
