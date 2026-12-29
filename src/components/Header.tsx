'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { withBasePath } from '@/lib/basePath';
import gsap from 'gsap';
import { ArrowUpRight } from 'lucide-react';
import { siteContent } from '@/data/content';
import {
  HeaderSurface,
  isLightSurface,
  useSceneStore,
} from '@/store/useSceneStore';
import { BtaLogo } from './BtaLogo';
import { NavigationOverlay } from './NavigationOverlay';
import { useRouteTransition } from './motion/RouteTransitionProvider';
import { triggerTallyRegistration } from '@/lib/tally';

/**
 * `bta-draft-3` Shared Nav (`10:39` + `Hero V2 29:333`):
 * - Center frosted glass pill track (`bg-white/[0.06] border-white/[0.16] rounded-full backdrop-blur-md`)
 *   with sliding frosted glass active indicator and centered 4px Lime anchor dot.
 * - Right actions: pulsing `• Înscrieri 2026` pill + `VIP ↗` pill + solid Lime `ÎNSCRIE-TE ↗` + `MENU ☰`.
 */
export function Header() {
  const pathname = usePathname();
  const menuOpen = useSceneStore((s) => s.menuOpen);
  const setMenuOpen = useSceneStore((s) => s.setMenuOpen);
  const storeSurface = useSceneStore((s) => s.headerSurface);
  const preloaderDone = useSceneStore((s) => s.preloaderDone);
  const { navigate } = useRouteTransition();

  const headerRef = useRef<HTMLElement | null>(null);
  const pillTrackRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  const [scrolled, setScrolled] = useState(false);
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const lastYRef = useRef(0);
  const enteredRef = useRef(false);

  const isRegistration = pathname === '/inscriere';
  const effectiveSurface: HeaderSurface = menuOpen
    ? 'carbon'
    : isRegistration
      ? 'white'
      : storeSurface;
  const light = isLightSurface(effectiveSurface);
  const isAccentBg = effectiveSurface === 'lime' || effectiveSurface === 'orange';

  const activeIdx = Math.max(
    0,
    siteContent.navigation.findIndex((item) =>
      item.routeMatch === '/'
        ? pathname === '/'
        : pathname.startsWith(item.routeMatch)
    )
  );
  const targetIdx = hoveredIdx !== null ? hoveredIdx : activeIdx;

  const measureIndicator = useCallback((idx: number) => {
    const track = pillTrackRef.current;
    const tab = tabRefs.current[idx];
    if (!track || !tab) return;
    setIndicator({
      left: tab.offsetLeft,
      width: tab.offsetWidth,
      ready: true,
    });
  }, []);

  useLayoutEffect(() => {
    measureIndicator(targetIdx);
  }, [targetIdx, pathname, measureIndicator]);

  useEffect(() => {
    const onResize = () => measureIndicator(targetIdx);
    window.addEventListener('resize', onResize, { passive: true });
    if (document.fonts) {
      document.fonts.ready.then(onResize).catch(() => {});
    }
    return () => window.removeEventListener('resize', onResize);
  }, [targetIdx, measureIndicator]);

  useEffect(() => {
    const el = headerRef.current;
    if (!el || !preloaderDone || enteredRef.current) return;
    enteredRef.current = true;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.fromTo(
      el,
      { y: -56, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out', clearProps: 'transform,opacity' }
    );
  }, [preloaderDone]);

  useEffect(() => {
    const sync = (y: number) => {
      setScrolled((prev) => {
        const next = y > 24;
        return prev === next ? prev : next;
      });

      const delta = y - lastYRef.current;
      lastYRef.current = y;

      if (y < 96) {
        setHiddenOnScroll(false);
      } else if (delta > 6) {
        setHiddenOnScroll(true);
      } else if (delta < -4) {
        setHiddenOnScroll(false);
      }
    };

    lastYRef.current = useSceneStore.getState().scrollY;
    sync(lastYRef.current);
    return useSceneStore.subscribe((s) => sync(s.scrollY));
  }, []);

  useEffect(() => {
    setHiddenOnScroll(false);
    setHoveredIdx(null);
    lastYRef.current = 0;
  }, [pathname]);

  const isHidden = hiddenOnScroll && !menuOpen && !focusWithin;

  const surfaceBgClass = (): string => {
    if (menuOpen) return 'bg-transparent text-cream border-transparent';
    if (isRegistration) {
      return 'bg-pureWhite/95 text-carbon border-carbon/10 backdrop-blur-md';
    }
    if (!scrolled) {
      return light
        ? 'bg-transparent text-carbon border-transparent'
        : 'bg-transparent text-cream border-transparent';
    }
    switch (effectiveSurface) {
      case 'navy':
        return 'bg-navy/[0.92] text-cream border-cream/15 backdrop-blur-md shadow-[0_6px_24px_rgba(0,0,0,0.24)]';
      case 'cream':
        return 'bg-cream/[0.92] text-carbon border-carbon/12 backdrop-blur-md shadow-[0_6px_24px_rgba(0,0,0,0.06)]';
      case 'lime':
        return 'bg-lime/[0.94] text-carbon border-carbon/15 backdrop-blur-md';
      case 'orange':
        return 'bg-orange/[0.94] text-carbon border-carbon/15 backdrop-blur-md';
      case 'white':
        return 'bg-pureWhite/[0.96] text-carbon border-carbon/10 backdrop-blur-md';
      default:
        return 'bg-[#0b0c0c]/[0.88] text-cream border-cream/12 backdrop-blur-md shadow-[0_6px_24px_rgba(0,0,0,0.3)]';
    }
  };

  return (
    <>
      <header
        ref={headerRef}
        data-surface={light ? 'light' : 'dark'}
        onFocus={() => setFocusWithin(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setFocusWithin(false);
          }
        }}
        style={{
          transform: isHidden ? 'translate3d(0, -108%, 0)' : 'translate3d(0, 0, 0)',
          transition:
            'transform 0.4s var(--bta-ease-out), background-color 0.32s ease, border-color 0.32s ease, color 0.32s ease',
        }}
        className={`fixed inset-x-0 top-0 z-[60] border-b will-change-transform ${surfaceBgClass()}`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-6 md:px-10">
          {/* Official Brandbook BTA Logo */}
          <a
            href={withBasePath('/')}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              setMenuOpen(false);
              navigate('/');
            }}
            aria-label="Business Tech Academy — Acasă"
            className="inline-flex min-h-[40px] shrink-0 items-center py-1 pr-2"
          >
            <BtaLogo
              surface={effectiveSurface}
              variant={isAccentBg ? 'simple' : 'full'}
              className={
                isAccentBg ? 'w-[84px] sm:w-[96px]' : 'w-[120px] sm:w-[136px]'
              }
            />
          </a>

          {/* Frosted Glass Pill Track (`10:39`) with Sliding Glass Indicator & 4px Lime Anchor Dot */}
          <nav
            aria-label="Navigare principală"
            className={`hidden transition-opacity duration-200 lg:flex ${
              menuOpen ? 'pointer-events-none opacity-0' : 'opacity-100'
            }`}
          >
            <div
              ref={pillTrackRef}
              onMouseLeave={() => setHoveredIdx(null)}
              className={`relative flex items-center gap-0.5 rounded-full border p-1.5 backdrop-blur-md transition-colors duration-300 ${
                light
                  ? 'border-carbon/15 bg-carbon/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]'
                  : 'border-white/[0.16] bg-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]'
              }`}
            >
              <span
                aria-hidden="true"
                style={{
                  transform: `translate3d(${indicator.left}px, 0, 0)`,
                  width: `${indicator.width}px`,
                  opacity: indicator.ready ? 1 : 0,
                  transition:
                    'transform 280ms var(--bta-ease-out), width 280ms var(--bta-ease-out), opacity 180ms ease',
                }}
                className={`pointer-events-none absolute bottom-1.5 left-0 top-1.5 rounded-full border ${
                  light
                    ? 'border-carbon/25 bg-pureWhite/80 shadow-[0_6px_14px_-4px_rgba(0,0,0,0.14)]'
                    : 'border-white/[0.38] bg-white/[0.12] shadow-[0_6px_14px_-4px_rgba(0,0,0,0.32)]'
                }`}
              />

              {siteContent.navigation.map((item, idx) => {
                const active = idx === activeIdx;

                return (
                  <a
                    key={item.href}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    href={withBasePath(item.href)}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onFocus={() => setHoveredIdx(idx)}
                    onBlur={() => setHoveredIdx(null)}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                      e.preventDefault();
                      navigate(item.href);
                    }}
                    aria-current={active ? 'page' : undefined}
                    className={`relative z-10 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-[11px] tracking-[0.02em] transition-colors ${
                      light
                        ? active
                          ? 'font-semibold text-carbon'
                          : 'text-carbon/75 hover:text-carbon'
                        : active
                          ? 'font-semibold text-cream'
                          : 'text-cream/75 hover:text-cream'
                    }`}
                  >
                    <span
                      className={
                        active ? (light ? 'text-navy' : 'text-lime') : 'opacity-55'
                      }
                    >
                      {item.code}
                    </span>
                    <span>{item.label}</span>

                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute -bottom-[2px] left-1/2 h-1 w-1 -translate-x-1/2 rounded-full transition-transform duration-300 ${
                        active
                          ? light
                            ? 'scale-100 bg-navy'
                            : 'scale-100 bg-lime shadow-[0_0_8px_#c6fe33]'
                          : 'scale-0 bg-transparent'
                      }`}
                    />
                  </a>
                );
              })}
            </div>
          </nav>

          {/* Right Actions: Înscrieri 2026 + VIP ↗ + Solid Lime ÎNSCRIE-TE ↗ + MENU */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                void triggerTallyRegistration(() => navigate('/inscriere'));
              }}
              className={`hidden items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[11px] font-medium tracking-wide transition-colors md:inline-flex ${
                light
                  ? 'border-carbon/20 bg-carbon/[0.05] text-carbon hover:border-navy hover:bg-navy hover:text-cream'
                  : 'border-white/[0.16] bg-white/[0.05] text-cream backdrop-blur-sm hover:border-lime hover:text-lime'
              }`}
            >
              <span className="relative flex h-3 w-3 items-center justify-center" aria-hidden="true">
                <span
                  className={`bta-pulse-ring absolute inset-0 rounded-full ${
                    light ? 'bg-navy/45' : 'bg-lime/65'
                  }`}
                />
                <span
                  className={`relative h-1.5 w-1.5 rounded-full ${
                    light ? 'bg-navy' : 'bg-lime'
                  }`}
                />
              </span>
              <span>Înscrieri 2026</span>
            </button>

            <a
              href={siteContent.brand.vipUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="VIP România (se deschide într-o filă nouă)"
              className={`hidden items-center gap-1 rounded-full border px-3 py-1.5 font-mono text-[11px] font-medium tracking-wider transition-colors xl:inline-flex ${
                light
                  ? 'border-carbon/25 text-carbon hover:border-navy hover:bg-navy hover:text-cream'
                  : 'border-white/20 bg-white/[0.04] text-cream/90 hover:border-lime hover:text-lime'
              }`}
            >
              <span>VIP</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                void triggerTallyRegistration(() => navigate('/inscriere'));
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border-[1.5px] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider transition-all duration-300 active:scale-95 ${
                light
                  ? 'border-carbon bg-carbon text-lime hover:border-navy hover:bg-navy hover:text-cream'
                  : 'border-lime bg-lime text-carbon hover:border-cream hover:bg-cream'
              }`}
            >
              <span>ÎNSCRIE-TE</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Închide meniul' : 'Deschide meniul'}
              className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg border-[1.5px] px-3 font-mono text-xs tracking-wider transition-all duration-300 active:scale-95 ${
                menuOpen
                  ? 'border-lime bg-lime text-carbon'
                  : light
                    ? 'border-carbon/30 text-carbon hover:border-carbon hover:bg-carbon hover:text-lime'
                    : 'border-white/25 text-cream hover:border-lime hover:text-lime'
              }`}
            >
              <span className="hidden sm:inline">
                {menuOpen ? 'ÎNCHIDE' : 'MENU'}
              </span>
              <span
                aria-hidden="true"
                className="relative flex h-4 w-4 flex-col items-center justify-center"
              >
                <span
                  className={`block h-[1.5px] w-4 bg-current transition-transform duration-300 ${
                    menuOpen ? 'translate-y-[0.75px] rotate-45' : '-translate-y-1'
                  }`}
                />
                <span
                  className={`block h-[1.5px] w-4 bg-current transition-transform duration-300 ${
                    menuOpen ? '-translate-y-[0.75px] -rotate-45' : 'translate-y-1'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      <NavigationOverlay />
    </>
  );
}
