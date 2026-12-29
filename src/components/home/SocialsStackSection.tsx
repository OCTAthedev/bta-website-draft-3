'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

const FULL_HEADING = 'URMĂREȘTE @BTACADEMY.RO PE...';

interface SocialCardData {
  id: 'tiktok' | 'instagram' | 'linkedin';
  code: string;
  name: string;
  handle: string;
  meta: string;
  href: string;
  baseRotate: number;
}

const SOCIAL_CARDS: SocialCardData[] = [
  {
    id: 'tiktok',
    code: '>_ 01 / tiktok',
    name: 'TIKTOK',
    handle: '@btacademy.ro',
    meta: '[—] urmăritori · [—] like-uri',
    href: 'https://www.tiktok.com/@btacademy.ro',
    baseRotate: -9,
  },
  {
    id: 'instagram',
    code: '>_ 02 / instagram',
    name: 'INSTAGRAM',
    handle: '@btacademy.ro',
    meta: '[—] urmăritori · [—] postări',
    href: 'https://www.instagram.com/btacademy.ro',
    baseRotate: 0,
  },
  {
    id: 'linkedin',
    code: '>_ 03 / linkedin',
    name: 'LINKEDIN',
    handle: '@btacademy.ro',
    meta: '[—] urmăritori · [—] postări',
    href: 'https://www.linkedin.com',
    baseRotate: 9,
  },
];

function BrandGlyph({ id }: { id: SocialCardData['id'] }) {
  if (id === 'tiktok') {
    return (
      <div className="relative flex h-[136px] w-[136px] items-center justify-center rounded-[36px] border border-white/15 bg-[#0a0a0a] shadow-[0_18px_28px_rgba(0,0,0,0.48)]">
        <svg viewBox="0 0 48 48" className="absolute h-[76px] w-[76px] -translate-x-[3px] -translate-y-[3px]" fill="#25F4EE" aria-hidden="true">
          <path d="M33.6 15.8c-2.6-1.7-4.4-4.5-4.8-7.8h-6.1v23.2c0 2.9-2.4 5.3-5.3 5.3s-5.3-2.4-5.3-5.3 2.4-5.3 5.3-5.3c.6 0 1.2.1 1.7.3v-6.2c-.6-.1-1.1-.1-1.7-.1-6.3 0-11.4 5.1-11.4 11.4s5.1 11.4 11.4 11.4 11.4-5.1 11.4-11.4V19.6c2.4 1.7 5.3 2.7 8.4 2.7v-6c-1.3 0-2.5-.2-3.6-.5z" />
        </svg>
        <svg viewBox="0 0 48 48" className="absolute h-[76px] w-[76px] translate-x-[3px] translate-y-[3px]" fill="#FE2C55" aria-hidden="true">
          <path d="M33.6 15.8c-2.6-1.7-4.4-4.5-4.8-7.8h-6.1v23.2c0 2.9-2.4 5.3-5.3 5.3s-5.3-2.4-5.3-5.3 2.4-5.3 5.3-5.3c.6 0 1.2.1 1.7.3v-6.2c-.6-.1-1.1-.1-1.7-.1-6.3 0-11.4 5.1-11.4 11.4s5.1 11.4 11.4 11.4 11.4-5.1 11.4-11.4V19.6c2.4 1.7 5.3 2.7 8.4 2.7v-6c-1.3 0-2.5-.2-3.6-.5z" />
        </svg>
        <svg viewBox="0 0 48 48" className="relative h-[76px] w-[76px]" fill="#FFFFFF" aria-hidden="true">
          <path d="M33.6 15.8c-2.6-1.7-4.4-4.5-4.8-7.8h-6.1v23.2c0 2.9-2.4 5.3-5.3 5.3s-5.3-2.4-5.3-5.3 2.4-5.3 5.3-5.3c.6 0 1.2.1 1.7.3v-6.2c-.6-.1-1.1-.1-1.7-.1-6.3 0-11.4 5.1-11.4 11.4s5.1 11.4 11.4 11.4 11.4-5.1 11.4-11.4V19.6c2.4 1.7 5.3 2.7 8.4 2.7v-6c-1.3 0-2.5-.2-3.6-.5z" />
        </svg>
      </div>
    );
  }

  if (id === 'instagram') {
    return (
      <div
        className="flex h-[136px] w-[136px] items-center justify-center rounded-[36px] shadow-[0_18px_30px_rgba(0,0,0,0.45)]"
        style={{
          background:
            'radial-gradient(circle at 28% 106%, #fdf497 0%, #fdf497 6%, #fd5949 45%, #d6249f 62%, #285AEB 92%)',
        }}
      >
        <svg viewBox="0 0 48 48" className="h-[80px] w-[80px]" fill="none" aria-hidden="true">
          <rect x="7" y="7" width="34" height="34" rx="10" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="24" cy="24" r="8.2" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="34.5" cy="13.5" r="2.6" fill="#FFFFFF" />
        </svg>
      </div>
    );
  }

  return (
    <div className="flex h-[136px] w-[136px] items-center justify-center rounded-[36px] bg-[#0A66C2] shadow-[0_18px_30px_rgba(0,0,0,0.45)]">
      <svg viewBox="0 0 48 48" className="h-[74px] w-[74px]" fill="#FFFFFF" aria-hidden="true">
        <path d="M12.5 19.2h6.2v20h-6.2v-20zm3.1-9.9c2 0 3.6 1.6 3.6 3.6s-1.6 3.6-3.6 3.6-3.6-1.6-3.6-3.6 1.6-3.6 3.6-3.6zM22.4 19.2h5.9v2.7h.1c.8-1.6 2.8-3.2 5.9-3.2 6.3 0 7.4 4.1 7.4 9.5v11h-6.2v-9.7c0-2.3 0-5.3-3.2-5.3s-3.7 2.5-3.7 5.1v9.9h-6.2v-20z" />
      </svg>
    </div>
  );
}

/**
 * Exact `bta-draft-3` Socials Stack (`10:346` & `10:419`, Note 11):
 * Three fanned frosted-glass cards (`backdrop-filter: blur(18px) saturate(1.6)`) over 5 colored brand glow orbs!
 */
export function SocialsStackSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const [typedCount, setTypedCount] = useState(0);
  const [dealt, setDealt] = useState(false);
  const [hoveredId, setHoveredId] = useState<SocialCardData['id'] | null>(null);

  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setInView(true);
      setTypedCount(FULL_HEADING.length);
      setDealt(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
    );
    io.observe(sec);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const dealTimer = window.setTimeout(() => setDealt(true), 220);
    return () => window.clearTimeout(dealTimer);
  }, [inView]);

  useEffect(() => {
    if (!inView || typedCount >= FULL_HEADING.length) return;
    const id = window.setTimeout(() => {
      setTypedCount((prev) => prev + 1);
    }, 22);
    return () => window.clearTimeout(id);
  }, [inView, typedCount]);

  return (
    <section
      ref={sectionRef}
      id="social"
      data-header-surface="carbon"
      className="relative z-20 overflow-clip bg-[#121212] pb-28 pt-16 text-cream sm:pb-36 sm:pt-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none text-center"
      >
        <span
          className="font-display-bta text-[clamp(14rem,34vw,30rem)] leading-none tracking-tight text-transparent"
          style={{ WebkitTextStroke: '1px rgba(243, 230, 196, 0.06)' }}
        >
          BTA
        </span>
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-mono text-xs text-lime">{'>_ follow'}</p>
          <h2
            aria-label={FULL_HEADING}
            className="font-display-bta mt-3 min-h-[1.15em] text-[clamp(2.4rem,5.8vw,4.8rem)] leading-[1.08] text-[#f3e6c4]"
          >
            <span>{FULL_HEADING.slice(0, typedCount)}</span>
            {typedCount < FULL_HEADING.length && (
              <span
                aria-hidden="true"
                className="bta-caret-blink ml-1 inline-block h-[0.78em] w-[0.38em] translate-y-[0.06em] bg-lime"
              />
            )}
          </h2>
          <p className="mt-3 font-sans text-sm text-[#f3e6c4]/70 sm:text-base">
            TikTok · Instagram · LinkedIn: behind the scenes din fiecare săptămână.
          </p>
        </div>

        {/* 3 Fanned Frosted Glass Cards over 5 Glowing Brand Orbs */}
        <div className="relative mx-auto mt-14 flex min-h-[500px] max-w-[1120px] flex-col items-center justify-center gap-6 lg:flex-row lg:gap-0">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
            <div
              className="absolute left-[14%] top-[28%] h-[230px] w-[230px] rounded-full transition-opacity duration-300"
              style={{
                background: 'radial-gradient(circle, rgba(37,244,238,0.85) 0%, rgba(37,244,238,0) 70%)',
                filter: 'blur(68px)',
                opacity: hoveredId === 'tiktok' ? 0.92 : 0.6,
              }}
            />
            <div
              className="absolute left-[26%] top-[44%] h-[230px] w-[230px] rounded-full transition-opacity duration-300"
              style={{
                background: 'radial-gradient(circle, rgba(254,44,85,0.85) 0%, rgba(254,44,85,0) 70%)',
                filter: 'blur(72px)',
                opacity: hoveredId === 'tiktok' ? 0.92 : 0.58,
              }}
            />
            <div
              className="absolute left-[40%] top-[16%] h-[250px] w-[250px] rounded-full transition-opacity duration-300"
              style={{
                background: 'radial-gradient(circle, rgba(214,36,159,0.85) 0%, rgba(214,36,159,0) 70%)',
                filter: 'blur(74px)',
                opacity: hoveredId === 'instagram' ? 0.94 : 0.62,
              }}
            />
            <div
              className="absolute left-[48%] top-[48%] h-[240px] w-[240px] rounded-full transition-opacity duration-300"
              style={{
                background: 'radial-gradient(circle, rgba(253,160,33,0.82) 0%, rgba(253,160,33,0) 70%)',
                filter: 'blur(72px)',
                opacity: hoveredId === 'instagram' ? 0.92 : 0.58,
              }}
            />
            <div
              className="absolute right-[14%] top-[30%] h-[250px] w-[250px] rounded-full transition-opacity duration-300"
              style={{
                background: 'radial-gradient(circle, rgba(10,102,194,0.92) 0%, rgba(10,102,194,0) 70%)',
                filter: 'blur(74px)',
                opacity: hoveredId === 'linkedin' ? 0.95 : 0.62,
              }}
            />
          </div>

          {SOCIAL_CARDS.map((card, idx) => {
            const isHovered = hoveredId === card.id;
            const zIndex = isHovered ? 30 : idx === 1 ? 20 : 10;
            const fanOffset = idx === 0 ? -18 : idx === 2 ? 18 : 0;
            const dealTranslateX = dealt ? 0 : idx === 0 ? 120 : idx === 2 ? -120 : 0;
            const dealTranslateY = dealt ? (idx === 1 ? -10 : 10) : 44;

            return (
              <a
                key={card.id}
                href={card.href}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => setHoveredId(card.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(card.id)}
                onBlur={() => setHoveredId(null)}
                data-cursor="view"
                data-cursor-label={`${card.name} ↗`}
                style={{
                  zIndex,
                  transform: isHovered
                    ? `translate3d(${fanOffset}px, -18px, 0) rotate(0deg) scale(1.03)`
                    : `translate3d(${dealTranslateX + fanOffset}px, ${dealTranslateY}px, 0) rotate(${dealt ? card.baseRotate : 0}deg) scale(${dealt ? 1 : 0.92})`,
                  opacity: dealt ? 1 : 0,
                  transition: isHovered
                    ? 'transform 220ms var(--bta-ease-out), border-color 220ms ease, box-shadow 220ms ease'
                    : `transform 600ms var(--bta-ease-out) ${idx * 80}ms, opacity 500ms ease ${idx * 80}ms, border-color 220ms ease`,
                  backdropFilter: 'blur(18px) saturate(1.6)',
                  WebkitBackdropFilter: 'blur(18px) saturate(1.6)',
                }}
                className={`group relative flex h-[430px] w-full max-w-[310px] flex-col items-center justify-between overflow-hidden rounded-[30px] border p-6 shadow-[0_30px_60px_-10px_rgba(0,0,0,0.45)] will-change-transform sm:h-[450px] sm:max-w-[320px] lg:-mx-5 ${
                  isHovered
                    ? 'border-lime/75 bg-white/[0.13] shadow-[0_36px_74px_-12px_rgba(0,0,0,0.6)]'
                    : 'border-white/[0.26] bg-white/[0.08]'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-mono text-[10px] font-medium text-[#f3e6c4]/75">
                    {card.code}
                  </span>
                  <span className="grid h-[34px] w-[34px] place-items-center rounded-full border border-white/30 bg-white/[0.08] text-[#f3e6c4] transition-all duration-200 group-hover:border-lime group-hover:bg-lime group-hover:text-[#121212]">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>

                <div className="my-auto flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                  <BrandGlyph id={card.id} />
                </div>

                <div className="w-full space-y-1.5 text-left">
                  <h3 className="font-display-bta text-[50px] leading-[0.9] text-[#f3e6c4]">
                    {card.name}
                  </h3>
                  <p className="font-mono text-xs font-bold text-lime">
                    {card.handle}
                  </p>
                  <p className="font-mono text-[10px] text-[#f3e6c4]/60">
                    {card.meta}
                  </p>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
