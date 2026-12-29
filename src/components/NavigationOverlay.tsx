'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ArrowUpRight } from 'lucide-react';
import { siteContent } from '@/data/content';
import { useSceneStore } from '@/store/useSceneStore';
import { useRouteTransition } from './motion/RouteTransitionProvider';
import { triggerTallyRegistration } from '@/lib/tally';

const OVERLAY_LINKS = [
  { code: '01', label: 'ACASĂ', href: '/', cardId: 'glass' },
  { code: '02', label: 'DESPRE', href: '/despre', cardId: 'prism' },
  { code: '03', label: 'MENTORI & PROIECTE', href: '/mentori', cardId: 'chrome' },
  { code: '04', label: 'ECHIPA BTA', href: '/echipa', cardId: 'chrome' },
  { code: '05', label: 'CONTACT', href: '/contact', cardId: 'neon' },
  { code: '06', label: 'ÎNSCRIERE', href: '/inscriere', cardId: 'neon' },
] as const;

const PREVIEW_CARDS = [
  {
    id: 'glass',
    code: '01',
    title: 'STICLĂ · HERO',
    subtitle: 'Ai cod. Îți lipsește businessul.',
    image: siteContent.assets.objects3dPreviews.glassOrb,
    glow: 'bg-[radial-gradient(circle,rgba(198,254,51,0.34)_0%,transparent_72%)]',
  },
  {
    id: 'prism',
    code: '02',
    title: 'PRISMĂ · DESPRE',
    subtitle: 'Misiune, 7 valori, arhetipuri & FAQ',
    image: siteContent.assets.objects3dPreviews.glassPrism,
    glow: 'bg-[radial-gradient(circle,rgba(90,200,255,0.32)_0%,transparent_72%)]',
  },
  {
    id: 'chrome',
    code: '03',
    title: 'CROM · MENTORI & ECHIPĂ',
    subtitle: 'Oameni reali, proiecte Demo Day',
    image: siteContent.assets.objects3dPreviews.chromeRings,
    glow: 'bg-[radial-gradient(circle,rgba(120,175,255,0.35)_0%,transparent_72%)]',
  },
  {
    id: 'neon',
    code: '04',
    title: 'NEON · ÎNSCRIERE & CONTACT',
    subtitle: 'Formular Tally · 3 săptămâni · 0 RON',
    image: siteContent.assets.objects3dPreviews.neonRing,
    glow: 'bg-[radial-gradient(circle,rgba(253,96,33,0.32)_0%,transparent_72%)]',
  },
];

/**
 * Full-Screen Choreographed Menu Drawer (inspired by landonorris.com):
 * - Radial circular clip-path wipe from top-right.
 * - Left 2x2 backlit Brandbook 3D preview grid synced to hovered route.
 * - Right giant Tek Condensed links with animated Lime squiggle underline.
 */
export function NavigationOverlay() {
  const pathname = usePathname();
  const menuOpen = useSceneStore((s) => s.menuOpen);
  const setMenuOpen = useSceneStore((s) => s.setMenuOpen);
  const { navigate } = useRouteTransition();

  const [mounted, setMounted] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const lenis = useSceneStore.getState().lenis;
    if (menuOpen) {
      setMounted(true);
      lenis?.stop();
      document.body.style.overflow = 'hidden';
    } else {
      lenis?.start();
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!mounted) return;
    const overlay = overlayRef.current;
    const content = contentRef.current;
    if (!overlay || !content) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const links = content.querySelectorAll<HTMLElement>('[data-menu-link]');
    const cards = content.querySelectorAll<HTMLElement>('[data-menu-card]');

    if (menuOpen) {
      if (reduced) {
        gsap.set(overlay, { clipPath: 'circle(155% at calc(100% - 44px) 36px)' });
        gsap.set([links, cards], { opacity: 1, yPercent: 0, y: 0 });
        return;
      }

      const tl = gsap.timeline();
      tl.fromTo(
        overlay,
        { clipPath: 'circle(0% at calc(100% - 44px) 36px)' },
        {
          clipPath: 'circle(155% at calc(100% - 44px) 36px)',
          duration: 0.72,
          ease: 'expo.inOut',
        },
        0
      );
      tl.fromTo(
        links,
        { yPercent: 108, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.56,
          stagger: 0.045,
          ease: 'power4.out',
        },
        0.18
      );
      tl.fromTo(
        cards,
        { y: 24, opacity: 0, scale: 0.96 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.52,
          stagger: 0.05,
          ease: 'power3.out',
        },
        0.22
      );
      return () => {
        tl.kill();
      };
    } else {
      if (reduced) {
        setMounted(false);
        return;
      }
      const tl = gsap.timeline({ onComplete: () => setMounted(false) });
      tl.to([links, cards], { opacity: 0, y: -12, duration: 0.18, ease: 'power2.in' }, 0);
      tl.to(
        overlay,
        {
          clipPath: 'circle(0% at calc(100% - 44px) 36px)',
          duration: 0.44,
          ease: 'expo.inOut',
        },
        0.05
      );
      return () => {
        tl.kill();
      };
    }
  }, [menuOpen, mounted]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen, setMenuOpen]);

  if (!mounted) return null;

  const activeLink =
    OVERLAY_LINKS.find((l) => l.href === (hoveredHref ?? pathname)) ??
    OVERLAY_LINKS[0];

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="Meniu Business Tech Academy"
      style={{ clipPath: 'circle(0% at calc(100% - 44px) 36px)' }}
      className="fixed inset-0 z-[58] flex flex-col overflow-x-hidden overflow-y-auto bg-carbon text-cream"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="bta-topo-bg absolute inset-0 opacity-90" />
        <div className="bta-ambient-lime absolute -right-24 -top-24 h-96 w-96 rounded-full opacity-45" />
        <div className="bta-ambient-cobalt absolute -bottom-28 -left-24 h-96 w-96 rounded-full opacity-75" />
      </div>

      <div
        ref={contentRef}
        className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-4 pb-8 pt-24 sm:px-6 md:px-10 md:pt-28"
      >
        <div className="grid flex-1 grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left: 2x2 Brandbook 3D Preview Grid */}
          <div className="hidden grid-cols-2 gap-4 lg:col-span-5 lg:grid">
            {PREVIEW_CARDS.map((card) => {
              const highlighted = activeLink.cardId === card.id;
              return (
                <div
                  key={card.id}
                  data-menu-card
                  className={`overflow-hidden rounded-bta border p-4 transition-all duration-500 ${
                    highlighted
                      ? 'border-lime bg-navy/90 shadow-[0_12px_40px_rgba(198,254,51,0.14)]'
                      : 'border-cream/15 bg-navy/40 opacity-75'
                  }`}
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-carbon/90">
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${card.glow} ${
                        highlighted ? 'opacity-100' : 'opacity-45'
                      }`}
                    />
                    <img
                      src={card.image}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      className={`relative z-10 h-full w-full object-contain p-4 transition-transform duration-500 ${
                        highlighted ? 'scale-105' : 'scale-95'
                      }`}
                    />
                    <span
                      className={`absolute left-3 top-3 z-20 rounded px-2 py-0.5 font-mono text-[11px] ${
                        highlighted ? 'bg-lime text-carbon' : 'bg-carbon/85 text-cream/80'
                      }`}
                    >
                      {card.code}
                    </span>
                  </div>
                  <p
                    className={`mt-3 font-mono text-[11px] tracking-wider ${
                      highlighted ? 'text-lime' : 'text-cream/75'
                    }`}
                  >
                    {card.title}
                  </p>
                  <p className="mt-0.5 truncate font-sans text-xs text-cream/85">
                    {card.subtitle}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Right: Giant Editorial Links with Lando-style Animated Lime Squiggle */}
          <div className="lg:col-span-7 lg:pl-8">
            <nav aria-label="Navigare completă">
              <ul className="space-y-2 sm:space-y-3">
                {OVERLAY_LINKS.map((item) => {
                  const active = pathname === item.href;
                  const hovered = hoveredHref === item.href;
                  const showWave = active || hovered;

                  return (
                    <li
                      key={item.href}
                      className="overflow-hidden border-b border-cream/10 pb-2"
                    >
                      <button
                        type="button"
                        data-menu-link
                        onMouseEnter={() => setHoveredHref(item.href)}
                        onMouseLeave={() => setHoveredHref(null)}
                        onFocus={() => setHoveredHref(item.href)}
                        onBlur={() => setHoveredHref(null)}
                        onClick={() => {
                          setMenuOpen(false);
                          if (item.href === '/inscriere') {
                            void triggerTallyRegistration(() =>
                              navigate('/inscriere')
                            );
                          } else {
                            navigate(item.href);
                          }
                        }}
                        className="group flex w-full items-baseline justify-between gap-4 py-1 text-left"
                      >
                        <span className="inline-flex items-baseline gap-4">
                          <span
                            className={`font-mono text-xs ${
                              showWave ? 'text-lime' : 'text-cream/45'
                            }`}
                          >
                            {item.code}
                          </span>
                          <span className="relative inline-block">
                            <span
                              className={`font-display-bta block text-[clamp(2.4rem,5.4vw,4.3rem)] leading-[1.12] transition-all duration-300 ${
                                showWave ? 'translate-x-1.5 text-lime' : 'text-cream'
                              }`}
                            >
                              {item.label}
                            </span>
                            <svg
                              viewBox="0 0 240 16"
                              fill="none"
                              aria-hidden="true"
                              className="pointer-events-none absolute -bottom-1 left-0 h-3 w-full overflow-visible"
                            >
                              <path
                                d="M2 10C48 2 96 15 144 7C186 1 214 12 238 6"
                                stroke="#C6FE33"
                                strokeWidth="3"
                                strokeLinecap="round"
                                style={{
                                  strokeDasharray: 260,
                                  strokeDashoffset: showWave ? 0 : 260,
                                  transition: 'stroke-dashoffset 0.55s cubic-bezier(0.65,0.05,0,1)',
                                }}
                              />
                            </svg>
                          </span>
                        </span>
                        <ArrowUpRight
                          className={`h-5 w-5 shrink-0 transition-all duration-300 ${
                            showWave
                              ? '-translate-y-0.5 translate-x-0.5 text-lime opacity-100'
                              : 'text-cream/40 opacity-50'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-cream/15 pt-5">
          <p className="font-mono text-xs text-lime sm:text-sm">
            {siteContent.brand.tagline}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            {siteContent.contact.socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs text-cream/80 transition-colors hover:text-lime"
              >
                {s.label} ↗
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
