'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useSceneStore } from '@/store/useSceneStore';

const COUNTER_STEPS = ['000', '027', '064', '089', '100'] as const;
const COUNTER_FILLS = [0.02, 0.27, 0.64, 0.89, 1.0] as const;
const WORDMARK = 'BUSINESS TECH ACADEMY';

/**
 * Figma Spec 01 (Frame 3:1533) — Kinetic Preloader + Lime Curtain Wipe:
 * - Split-letter CENTER_OUT wordmark (`y: 120 -> 0`, blur 20px -> 0) + staggered tagline.
 * - Rolling counter window (`000 -> 027 -> 064 -> 089 -> 100`) synced to bottom 2px Lime load bar.
 * - Scales wordmark (`1 -> 0.9`) as a full-bleed Lime curtain carrying `salut.` wipes UP (`expo.inOut`)
 *   to reveal the live 3D Hero cleanly.
 * - Runs once per session; skips instantly under `prefers-reduced-motion: reduce`.
 */
export function MotionPreloader() {
  const preloaderReady = useSceneStore((s) => s.preloaderReady);
  const [visible, setVisible] = useState(true);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const wordmarkWrapRef = useRef<HTMLDivElement | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const fillRef = useRef<HTMLDivElement | null>(null);
  const statusRef = useRef<HTMLDivElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const helloRef = useRef<HTMLParagraphElement | null>(null);

  const exitStartedRef = useRef(false);
  const sequenceReadyRef = useRef(false);

  const triggerCurtainWipe = () => {
    if (exitStartedRef.current) return;
    exitStartedRef.current = true;
    sessionStorage.setItem('bta_preloader_v4_seen', '1');

    const root = rootRef.current;
    const curtain = curtainRef.current;
    const hello = helloRef.current;
    const wordmarkWrap = wordmarkWrapRef.current;

    if (!root || !curtain) {
      setVisible(false);
      useSceneStore.getState().setPreloaderDone(true);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setVisible(false);
        useSceneStore.getState().setPreloaderDone(true);
      },
    });

    // Slight zoom-back on wordmark as Lime curtain rises (Figma 3:1537 scale 1 -> 0.9)
    if (wordmarkWrap) {
      tl.to(
        wordmarkWrap,
        { scale: 0.9, opacity: 0.35, duration: 0.55, ease: 'expo.inOut' },
        0
      );
    }

    // Lime curtain sweeps UP covering screen (Figma 3:1552)
    tl.fromTo(
      curtain,
      { yPercent: 100 },
      { yPercent: 0, duration: 0.62, ease: 'expo.inOut' },
      0.04
    );

    // Giant carbon `salut.` rises inside the Lime curtain (Figma 3:1553)
    if (hello) {
      tl.fromTo(
        hello,
        { y: 110, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.48, ease: 'power3.out' },
        0.24
      );
    }

    // Trigger Hero entrance just as the whole preloader+curtain sweeps UP off-screen
    tl.add(() => {
      useSceneStore.getState().setPreloaderDone(true);
    }, 0.82);

    tl.to(
      root,
      {
        yPercent: -100,
        duration: 0.72,
        ease: 'expo.inOut',
      },
      0.78
    );
  };

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const seen = sessionStorage.getItem('bta_preloader_v4_seen') === '1';

    if (reduced || seen) {
      setVisible(false);
      useSceneStore.getState().setPreloaderDone(true);
      return;
    }

    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const topItems = root.querySelectorAll<HTMLElement>('[data-pre-top]');
      const chars = root.querySelectorAll<HTMLElement>('[data-pre-char]');
      const tagWords = root.querySelectorAll<HTMLElement>('[data-pre-tag]');

      const tl = gsap.timeline();

      // Top bar metadata rise (Figma 3:1535, 3:1536)
      tl.fromTo(
        topItems,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.52, stagger: 0.08, ease: 'power3.out' },
        0.04
      );

      // Center-out split-letter wordmark reveal with blur clear (Figma 3:1538)
      tl.fromTo(
        chars,
        { y: 120, opacity: 0, filter: 'blur(18px)' },
        {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.65,
          stagger: { each: 0.032, from: 'center' },
          ease: 'power3.out',
        },
        0.08
      );

      // Tagline word reveal (Figma 3:1539)
      tl.fromTo(
        tagWords,
        { y: 28, opacity: 0, filter: 'blur(8px)' },
        {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.52,
          stagger: 0.065,
          ease: 'power3.out',
        },
        0.34
      );

      // Status right fade-in (Figma 3:1547)
      if (statusRef.current) {
        tl.fromTo(
          statusRef.current,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' },
          0.16
        );
      }

      // Stepped rolling counter 000 -> 027 -> 064 -> 089 -> 100 synced to 2px Lime fill (Figma 3:1541, 3:1551)
      const stepTimes = [0.22, 0.58, 0.92, 1.24];
      stepTimes.forEach((at, i) => {
        const slotIdx = i + 1;
        if (stripRef.current) {
          tl.to(
            stripRef.current,
            {
              yPercent: -(slotIdx * 20),
              duration: 0.34,
              ease: 'power3.inOut',
            },
            at
          );
        }
        if (fillRef.current) {
          tl.to(
            fillRef.current,
            {
              scaleX: COUNTER_FILLS[slotIdx],
              duration: 0.34,
              ease: 'power3.inOut',
            },
            at
          );
        }
      });

      tl.add(() => {
        sequenceReadyRef.current = true;
        if (useSceneStore.getState().preloaderReady) {
          triggerCurtainWipe();
        }
      }, 1.56);
    }, root);

    // Failsafe cap so slow networks never stall preloader
    const hardCap = window.setTimeout(() => {
      sequenceReadyRef.current = true;
      triggerCurtainWipe();
    }, 2250);

    return () => {
      window.clearTimeout(hardCap);
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    if (preloaderReady && sequenceReadyRef.current) {
      triggerCurtainWipe();
    }
  }, [preloaderReady]);

  if (!visible) return null;

  const taglineWords = ["< LET'S", 'DEBUG', 'THE', 'FUTURE >'];

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex flex-col justify-between overflow-clip bg-[#0b0b0f] px-6 py-8 text-cream will-change-transform sm:px-10 md:px-14"
    >
      {/* Top Bar (Figma 3:1534) */}
      <div className="relative z-10 flex items-center justify-between gap-4">
        <p
          data-pre-top
          className="font-display-bta text-lg tracking-wider text-cream opacity-0 sm:text-xl"
        >
          BUSINESS TECH ACADEMY <span className="font-mono text-xs text-lime">©26</span>
        </p>
        <p
          data-pre-top
          className="font-mono text-[11px] tracking-wider text-cream/60 opacity-0 sm:text-xs"
        >
          Se încarcă experiența — ediția [2026]
        </p>
      </div>

      {/* Center Split-Letter Wordmark (Figma 3:1537–3:1539) */}
      <div
        ref={wordmarkWrapRef}
        className="relative z-10 my-auto flex flex-col items-center text-center will-change-transform"
      >
        <div className="overflow-hidden py-2">
          <p className="font-display-bta flex flex-wrap justify-center gap-x-3 text-[clamp(2.8rem,8.4vw,7.4rem)] leading-[1.06] tracking-tight text-cream sm:gap-x-5">
            {WORDMARK.split(' ').map((word, wi) => (
              <span key={wi} className="inline-flex">
                {word.split('').map((ch, ci) => (
                  <span
                    key={`${wi}-${ci}`}
                    data-pre-char
                    className="inline-block opacity-0 will-change-[transform,opacity,filter]"
                  >
                    {ch}
                  </span>
                ))}
              </span>
            ))}
          </p>
        </div>

        <p className="mt-3 flex flex-wrap justify-center gap-2.5 font-mono text-base tracking-wide text-lime sm:text-2xl">
          {taglineWords.map((w, i) => (
            <span
              key={i}
              data-pre-tag
              className="inline-block opacity-0 will-change-[transform,opacity,filter]"
            >
              {w}
            </span>
          ))}
        </p>
      </div>

      {/* Bottom Rolling Counter + Status + 2px Lime Fill Bar (Figma 3:1540–3:1551) */}
      <div className="relative z-10">
        <div className="flex items-end justify-between gap-4 pb-5">
          {/* Rolling Counter Window */}
          <div className="h-[78px] overflow-hidden sm:h-[124px]">
            <div ref={stripRef} className="flex flex-col will-change-transform">
              {COUNTER_STEPS.map((num) => (
                <span
                  key={num}
                  className="font-display-bta block h-[78px] text-[78px] leading-none tracking-tight text-cream tabular-nums sm:h-[124px] sm:text-[124px]"
                >
                  {num}
                </span>
              ))}
            </div>
          </div>

          {/* Right Status */}
          <div ref={statusRef} className="flex flex-col items-end text-right opacity-0">
            <span className="font-display-bta text-5xl leading-none text-lime sm:text-6xl">
              %
            </span>
            <span className="mt-1 font-mono text-[11px] tracking-wider text-cream/65 sm:text-xs">
              Inițializare shadere 3D…
            </span>
          </div>
        </div>

        {/* 2px Full-Width Load Track & Lime Fill */}
        <div className="h-[2px] w-full overflow-hidden bg-cream/15">
          <div
            ref={fillRef}
            style={{ transform: 'scaleX(0.02)' }}
            className="h-full w-full origin-left bg-lime will-change-transform"
          />
        </div>
      </div>

      {/* Full-Bleed Lime Wipe Curtain (Figma 3:1552–3:1553) */}
      <div
        ref={curtainRef}
        style={{ transform: 'translate3d(0, 100%, 0)' }}
        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-lime text-carbon will-change-transform"
      >
        <p
          ref={helloRef}
          className="font-display-bta select-none text-[clamp(4.4rem,13vw,11rem)] leading-none tracking-tight text-carbon opacity-0"
        >
          salut.
        </p>
      </div>
    </div>
  );
}
