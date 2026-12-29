'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play, X } from 'lucide-react';
import { CommunityPhoto, siteContent } from '@/data/content';

const PHOTO_CATS = ['TOATE', 'WORKSHOP', 'MENTORAT', 'DEMO DAY', 'COMUNITATE'] as const;

const SCENE_THEMES: Record<
  CommunityPhoto['category'],
  { gradient: string; badge: string; sub: string; accent: string }
> = {
  'DEMO DAY': {
    gradient:
      'radial-gradient(circle at 52% 24%, rgba(253,160,64,0.34) 0%, rgba(30,22,16,0.92) 48%, #0e0f12 100%)',
    badge: 'LIVE',
    sub: 'SCENA PRINCIPALĂ · JURIU & PARTENERI',
    accent: '#FD6021',
  },
  WORKSHOP: {
    gradient:
      'radial-gradient(circle at 30% 25%, rgba(198,254,51,0.22) 0%, rgba(14,24,38,0.94) 52%, #0e1014 100%)',
    badge: 'SPRINT',
    sub: 'PROBLEM DISCOVERY & PROTOTIPARE MVP',
    accent: '#C6FE33',
  },
  MENTORAT: {
    gradient:
      'radial-gradient(circle at 68% 28%, rgba(72,138,255,0.28) 0%, rgba(8,21,46,0.95) 55%, #0d1016 100%)',
    badge: '1-LA-1',
    sub: 'FEEDBACK DIRECT CU FONDATORI & CTO',
    accent: '#5EE7FF',
  },
  COMUNITATE: {
    gradient:
      'radial-gradient(circle at 46% 30%, rgba(255,247,220,0.2) 0%, rgba(24,25,30,0.95) 54%, #101114 100%)',
    badge: 'VIP RO',
    sub: 'VOLUNTARI & PARTICIPANȚI EDIȚIA 2026',
    accent: '#C6FE33',
  },
};

function BackstageVisual({
  photo,
  active,
}: {
  photo: CommunityPhoto;
  active: boolean;
}) {
  const theme = SCENE_THEMES[photo.category];

  if (photo.imageSrc) {
    return (
      <img
        src={photo.imageSrc}
        alt={photo.caption}
        draggable={false}
        className="h-full w-full object-cover"
      />
    );
  }

  // Clean, rich dark-studio backstage placeholder (zero raw green ASCII grain)
  return (
    <div
      style={{ background: theme.gradient }}
      className="relative flex h-full w-full flex-col justify-between overflow-hidden p-5 text-left"
    >
      {/* Subtle architectural stage grid lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,247,220,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,247,220,0.4) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Minimalist stage spotlight silhouette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 opacity-45"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, ${theme.accent}44 0%, transparent 72%)`,
        }}
      />

      <div className="relative z-10 flex items-center justify-between font-mono text-[10px] text-cream/70">
        <span>{photo.placeholder}</span>
        <span>BTA · 2026</span>
      </div>

      {/* Center stylized studio frame icon */}
      <div className="relative z-10 my-auto flex flex-col items-center justify-center py-4 text-center">
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${
            active ? 'border-lime/65 bg-carbon/85 text-lime' : 'border-cream/25 bg-carbon/70 text-cream/85'
          }`}
        >
          <span className="font-display-bta text-2xl tracking-wider">BTA</span>
        </div>
        <p className="mt-3 max-w-[210px] font-mono text-[10px] uppercase tracking-[0.06em] text-cream/75">
          {theme.sub}
        </p>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-cream/15 pt-2.5 font-mono text-[9px] text-cream/55">
        <span>{`>_ galerie backstage`}</span>
        <span>FOTO REALĂ · READY</span>
      </div>
    </div>
  );
}

/**
 * 3D Curved Cylindrical Gallery Ring (`ENERGIA DIN SALĂ`) matching Reference Image 2:
 * - Warm Cream surface (`#FFF7DC`) with soft top-right Lime ambient glow.
 * - Top bar: `>_ culise` + `ENERGIA DIN SALĂ` on the left; solid Lime active filter pill & crisp
 *   bordered Cream pills on the right (`TOATE`, `WORKSHOP`, `MENTORAT`, `DEMO DAY`, `COMUNITATE`).
 * - Centerpiece: Continuous 3D curved dark gallery ring (`perspective: 1500px`, `preserve-3d`) where
 *   side panels curve backward in 3D space and the center active card pops forward with a crisp
 *   Lime `#C6FE33` border, category + orange `LIVE` pills, and bold uppercase caption!
 * - Left & right curved directional rotation arrows + drag-to-spin + bottom white pill dock featuring
 *   an elliptical 3D orbit dot indicator and WCAG 2.2.2 `AUTO-ROTATE` Pause/Play control.
 */
export function BackstageFilmStrip() {
  const [photoCat, setPhotoCat] = useState<(typeof PHOTO_CATS)[number]>('TOATE');
  // Start centered on DEMO DAY ("Pitch live pe scenă", index 2) matching reference image!
  const [activeIdx, setActiveIdx] = useState(2);
  const [autoRotate, setAutoRotate] = useState(true);
  const [hovered, setHovered] = useState(false);

  const dragStartRef = useRef<number | null>(null);

  const filtered =
    photoCat === 'TOATE'
      ? siteContent.communityPhotos
      : siteContent.communityPhotos.filter((p) => p.category === photoCat);

  // Build at least 5 panels for the curved 3D cylinder even when filtered to 1–2 items
  const ringItems: Array<{ photo: CommunityPhoto; uid: string; sourceIdx: number }> = (() => {
    if (filtered.length >= 5) {
      return filtered.map((photo, idx) => ({ photo, uid: photo.id, sourceIdx: idx }));
    }
    const out: Array<{ photo: CommunityPhoto; uid: string; sourceIdx: number }> = [];
    const targetLen = 5;
    for (let i = 0; i < targetLen; i++) {
      const sIdx = i % Math.max(1, filtered.length);
      const p = filtered[sIdx];
      if (p) out.push({ photo: p, uid: `${p.id}-dup-${i}`, sourceIdx: sIdx });
    }
    return out;
  })();

  const safeActive = ((activeIdx % ringItems.length) + ringItems.length) % ringItems.length;

  useEffect(() => {
    setActiveIdx(photoCat === 'TOATE' ? 2 : 0);
  }, [photoCat]);

  // Smooth auto-rotate interval (pauses on hover, manual pause, or reduced motion)
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !autoRotate || hovered) return;

    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % ringItems.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, [autoRotate, hovered, ringItems.length]);

  const step = (dir: -1 | 1) => {
    setActiveIdx((prev) => (prev + dir + ringItems.length) % ringItems.length);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartRef.current = e.clientX;
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current === null) return;
    const dx = e.clientX - dragStartRef.current;
    dragStartRef.current = null;
    if (Math.abs(dx) > 42) {
      step(dx < 0 ? 1 : -1);
    }
  };

  const count = ringItems.length;

  return (
    <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
      {/* Top Bar: `>_ culise` / `ENERGIA DIN SALĂ` + Crisp Filter Pills (matching Ref 2) */}
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="font-mono text-xs font-medium text-carbon/70 sm:text-sm">
            {'>_ culise'}
          </p>
          <h2 className="font-display-bta mt-1.5 text-left text-[clamp(2.8rem,5.8vw,4.6rem)] leading-[1.02] text-carbon">
            ENERGIA DIN SALĂ
          </h2>
        </div>

        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filtrează galeria de culise"
        >
          {PHOTO_CATS.map((cat) => {
            const active = photoCat === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setPhotoCat(cat)}
                className={`rounded-full border px-4 py-1.5 font-mono text-xs font-semibold tracking-wide transition-all duration-200 active:scale-95 ${
                  active
                    ? 'border-lime bg-lime text-carbon shadow-[0_6px_18px_rgba(198,254,51,0.45)]'
                    : 'border-carbon/75 bg-transparent text-carbon hover:bg-carbon hover:text-lime'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3D CURVED CYLINDRICAL GALLERY RING */}
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        className="relative mt-12 flex h-[430px] w-full select-none items-center justify-center sm:mt-14 sm:h-[470px]"
        style={{ perspective: '1500px' }}
      >
        {/* Left Curved Directional Arrow */}
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Rotește galeria spre stânga"
          className="group absolute left-0 top-1/2 z-30 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full text-carbon/70 transition-all hover:scale-110 hover:text-carbon sm:left-2"
        >
          <svg viewBox="0 0 36 36" fill="none" className="h-9 w-9" aria-hidden="true">
            <path
              d="M20 7C12 9 8 15 11 22C13 26 18 28 24 27"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M20 23.5L25 27L20.5 31"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* Right Curved Directional Arrow */}
        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Rotește galeria spre dreapta"
          className="group absolute right-0 top-1/2 z-30 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full text-carbon/70 transition-all hover:scale-110 hover:text-carbon sm:right-2"
        >
          <svg viewBox="0 0 36 36" fill="none" className="h-9 w-9" aria-hidden="true">
            <path
              d="M16 7C24 9 28 15 25 22C23 26 18 28 12 27"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M16 23.5L11 27L15.5 31"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* 3D Curved Ring Stage */}
        <div
          style={{ transformStyle: 'preserve-3d' }}
          className="relative flex h-full w-full items-center justify-center"
        >
          {ringItems.map((entry, idx) => {
            // Shortest signed cyclic distance from safeActive
            let rel = idx - safeActive;
            if (rel > count / 2) rel -= count;
            if (rel < -count / 2) rel += count;

            const absRel = Math.abs(rel);
            const isCenter = rel === 0;
            const visible = absRel <= 2;

            // Curved cylindrical band coordinates matching Ref 2:
            // Center pops proudly forward; ±1 and ±2 wrap cleanly backward along a 3D curved arc!
            const tx = isCenter ? 0 : rel * 242;
            const tz = isCenter ? 84 : absRel === 1 ? -46 : -148;
            const ry = isCenter ? 0 : -rel * 22;
            const scale = isCenter ? 1.04 : absRel === 1 ? 0.92 : 0.82;
            const zIndex = isCenter ? 30 : 20 - absRel * 5;
            const theme = SCENE_THEMES[entry.photo.category];

            return (
              <article
                key={entry.uid}
                onClick={() => {
                  if (!isCenter) setActiveIdx(idx);
                }}
                style={{
                  zIndex,
                  opacity: visible ? (isCenter ? 1 : absRel === 1 ? 0.96 : 0.85) : 0,
                  pointerEvents: visible ? 'auto' : 'none',
                  transform: `translate3d(${tx}px, 0, ${tz}px) rotateY(${ry}deg) scale(${scale})`,
                  transition:
                    'transform 560ms var(--bta-ease-out), opacity 380ms ease, border-color 280ms ease, box-shadow 360ms ease',
                }}
                className={`absolute flex flex-col overflow-hidden rounded-[22px] bg-[#151619] text-cream will-change-transform ${
                  isCenter
                    ? 'h-[396px] w-[300px] border-2 border-lime p-4 shadow-[0_30px_72px_rgba(26,26,26,0.34)] sm:h-[420px] sm:w-[336px]'
                    : 'h-[330px] w-[256px] cursor-pointer border border-white/10 p-3.5 shadow-[0_20px_46px_rgba(26,26,26,0.22)] hover:border-lime/55 sm:h-[346px] sm:w-[272px]'
                }`}
              >
                {/* Card Top Header */}
                {isCenter ? (
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-lime px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-carbon">
                        {entry.photo.category}
                      </span>
                      <span className="rounded-md bg-orange px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-pureWhite">
                        {theme.badge}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        step(1);
                      }}
                      aria-label="Cadrul următor"
                      className="grid h-7 w-7 place-items-center rounded-full border border-cream/25 bg-carbon text-cream/80 transition-colors hover:border-lime hover:text-lime"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <p className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-cream/90">
                    {entry.photo.category}
                  </p>
                )}

                {/* Visual Frame */}
                <div className="flex-1 overflow-hidden rounded-[14px] border border-white/10">
                  <BackstageVisual photo={entry.photo} active={isCenter} />
                </div>

                {/* Bold Uppercase Caption on Active Center Card (matching Ref 2, zero awkward truncation!) */}
                {isCenter && (
                  <h3 className="font-display-bta mt-3 line-clamp-2 text-center text-[22px] leading-[1.06] tracking-wide text-pureWhite sm:text-[26px]">
                    {entry.photo.caption}
                  </h3>
                )}
              </article>
            );
          })}
        </div>
      </div>

      {/* Bottom White Pill Dock: 3D Elliptical Orbit Indicator + AUTO-ROTATE Pause/Play (Ref 2!) */}
      <div className="mt-8 flex justify-center">
        <div className="inline-flex items-center gap-4 rounded-2xl border border-carbon/12 bg-pureWhite px-5 py-2.5 shadow-[0_12px_32px_rgba(26,26,26,0.08)]">
          {/* Miniature 3D Elliptical Orbit Dot Indicator */}
          <div className="relative flex h-9 w-[108px] items-center justify-center">
            <svg viewBox="0 0 112 36" fill="none" className="h-full w-full" aria-hidden="true">
              <ellipse
                cx="56"
                cy="18"
                rx="46"
                ry="11"
                stroke="#1A1A1A"
                strokeOpacity="0.22"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
            </svg>
            {ringItems.map((entry, idx) => {
              const ang = ((idx - safeActive) / count) * Math.PI * 2 + Math.PI * 0.5;
              const x = 56 + Math.cos(ang) * 44;
              const y = 18 + Math.sin(ang) * 10;
              const isFront = idx === safeActive;
              return (
                <button
                  key={entry.uid}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Afișează cadrul ${idx + 1}: ${entry.photo.caption}`}
                  style={{
                    left: `${(x / 112) * 100}%`,
                    top: `${(y / 36) * 100}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-300 ${
                    isFront
                      ? 'h-3 w-3 bg-carbon ring-2 ring-lime'
                      : 'h-1.5 w-1.5 bg-carbon/40 hover:bg-carbon'
                  }`}
                />
              );
            })}
          </div>

          <span aria-hidden="true" className="h-5 w-px bg-carbon/15" />

          {/* WCAG 2.2.2 AUTO-ROTATE Pause/Play Button */}
          <button
            type="button"
            onClick={() => setAutoRotate((a) => !a)}
            aria-label={autoRotate ? 'Oprește rotația automată' : 'Pornește rotația automată'}
            className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-carbon transition-colors hover:text-navy"
          >
            <span className="grid h-6 w-6 place-items-center rounded-full border border-carbon/75 text-carbon">
              {autoRotate ? (
                <Pause className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Play className="h-3 w-3" aria-hidden="true" />
              )}
            </span>
            <span>AUTO-ROTATE</span>
          </button>
        </div>
      </div>
    </div>
  );
}
