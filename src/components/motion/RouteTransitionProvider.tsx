'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSceneStore } from '@/store/useSceneStore';

gsap.registerPlugin(ScrollTrigger);

export interface NavigateOptions {
  /** When set (e.g. clicking a Lime NextPageBand), expands the band via clip-path into the next page */
  expandFromRect?: DOMRect | null;
}

interface RouteTransitionContextValue {
  navigate: (href: string, options?: NavigateOptions) => void;
}

const RouteTransitionContext = createContext<RouteTransitionContextValue>({
  navigate: () => {},
});

export function useRouteTransition() {
  return useContext(RouteTransitionContext);
}

const ROUTE_LABELS: Record<string, string> = {
  '/': 'ACASĂ',
  '/despre': 'DESPRE BTA',
  '/mentori': 'MENTORI & PROIECTE',
  '/echipa': 'ECHIPA BTA',
  '/contact': 'CONTACT',
  '/inscriere': 'ÎNSCRIERE',
};

/**
 * `bta-draft-3` Route Transitions:
 * 1. Next-Page Band Expansion (Despre Note 07): clicking any Lime NextPageBand grows the band
 *    smoothly via `clip-path: inset(top right bottom left) -> inset(0px)` (`500ms ease-in-out`),
 *    then peels away on the destination route (200ms crossfade on reduced motion).
 * 2. Standard Nav Clicks: crisp dual Lime + Carbon upward sweep preserving the persistent WebGL canvas.
 */
export function RouteTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const limeCurtainRef = useRef<HTMLDivElement | null>(null);
  const darkCurtainRef = useRef<HTMLDivElement | null>(null);
  const bandExpandRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const bandLabelRef = useRef<HTMLSpanElement | null>(null);
  const transitioningRef = useRef<'curtain' | 'band' | null>(null);
  const [targetLabel, setTargetLabel] = useState('BTA');

  const navigate = useCallback(
    (href: string, options?: NavigateOptions) => {
      if (!href) return;
      if (href.startsWith('http://') || href.startsWith('https://')) {
        window.open(href, '_blank', 'noopener,noreferrer');
        return;
      }

      if (href.startsWith('/#') && pathname === '/') {
        const target = document.querySelector<HTMLElement>(href.slice(1));
        if (target) {
          useSceneStore.getState().lenis?.scrollTo(target, { offset: -20 });
          window.history.replaceState(null, '', href.slice(1));
        }
        return;
      }

      const targetPath = href.split('#')[0] || '/';
      if (targetPath === pathname && !href.includes('#')) {
        useSceneStore.getState().lenis?.scrollTo(0);
        return;
      }

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const limeCurtain = limeCurtainRef.current;
      const darkCurtain = darkCurtainRef.current;
      const bandExpand = bandExpandRef.current;

      if (transitioningRef.current) return;

      useSceneStore.getState().setMenuOpen(false);
      setTargetLabel(ROUTE_LABELS[targetPath] ?? 'BTA');

      // Despre Note 07: Expanding Lime Band (`clip-path: inset(band) -> inset(0)`, 500ms ease-in-out)
      if (options?.expandFromRect && bandExpand) {
        if (reduced) {
          transitioningRef.current = 'band';
          gsap.fromTo(
            bandExpand,
            { clipPath: 'inset(0px 0px 0px 0px)', opacity: 0 },
            {
              opacity: 1,
              duration: 0.2,
              ease: 'power2.out',
              onComplete: () => router.push(href),
            }
          );
          return;
        }

        const r = options.expandFromRect;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const top = Math.max(0, Math.round(r.top));
        const right = Math.max(0, Math.round(vw - r.right));
        const bottom = Math.max(0, Math.round(vh - r.bottom));
        const left = Math.max(0, Math.round(r.left));

        transitioningRef.current = 'band';
        const tl = gsap.timeline({
          onComplete: () => router.push(href),
        });
        tl.fromTo(
          bandExpand,
          {
            opacity: 1,
            clipPath: `inset(${top}px ${right}px ${bottom}px ${left}px)`,
          },
          {
            clipPath: 'inset(0px 0px 0px 0px)',
            duration: 0.5,
            ease: 'power4.inOut',
          },
          0
        );
        if (bandLabelRef.current) {
          tl.fromTo(
            bandLabelRef.current,
            { y: 24, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.28, ease: 'power3.out' },
            0.16
          );
        }
        return;
      }

      if (reduced || !limeCurtain || !darkCurtain) {
        router.push(href);
        return;
      }

      transitioningRef.current = 'curtain';
      const tl = gsap.timeline({
        onComplete: () => {
          router.push(href);
        },
      });

      tl.fromTo(
        limeCurtain,
        { yPercent: 100 },
        { yPercent: 0, duration: 0.44, ease: 'expo.inOut' },
        0
      );
      tl.fromTo(
        darkCurtain,
        { yPercent: 100 },
        { yPercent: 0, duration: 0.46, ease: 'expo.inOut' },
        0.06
      );
      if (labelRef.current) {
        tl.fromTo(
          labelRef.current,
          { y: 26, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.28, ease: 'power3.out' },
          0.18
        );
      }
    },
    [pathname, router]
  );

  // Reveal new page once Next.js commits route
  useEffect(() => {
    const limeCurtain = limeCurtainRef.current;
    const darkCurtain = darkCurtainRef.current;
    const bandExpand = bandExpandRef.current;
    useSceneStore.getState().lenis?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);

    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 130);

    const mode = transitioningRef.current;
    if (!mode) {
      return () => window.clearTimeout(refreshId);
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (mode === 'band' && bandExpand) {
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(bandExpand, {
            opacity: 0,
            clipPath: 'inset(100% 0px 0px 0px)',
          });
          transitioningRef.current = null;
          ScrollTrigger.refresh();
        },
      });

      if (reduced) {
        tl.to(bandExpand, { opacity: 0, duration: 0.2, ease: 'power2.out' }, 0.04);
      } else {
        if (bandLabelRef.current) {
          tl.to(
            bandLabelRef.current,
            { y: -20, opacity: 0, duration: 0.18, ease: 'power2.in' },
            0.04
          );
        }
        tl.to(
          bandExpand,
          {
            clipPath: 'inset(0px 0px 100% 0px)',
            duration: 0.5,
            ease: 'power4.inOut',
          },
          0.08
        );
      }

      return () => {
        window.clearTimeout(refreshId);
        tl.kill();
      };
    }

    if (!limeCurtain || !darkCurtain) {
      transitioningRef.current = null;
      return () => window.clearTimeout(refreshId);
    }

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set([limeCurtain, darkCurtain], { yPercent: 100 });
        transitioningRef.current = null;
        ScrollTrigger.refresh();
      },
    });

    if (labelRef.current) {
      tl.to(labelRef.current, { y: -22, opacity: 0, duration: 0.2, ease: 'power2.in' }, 0.04);
    }
    tl.to(darkCurtain, { yPercent: -100, duration: 0.52, ease: 'expo.inOut' }, 0.08);
    tl.to(limeCurtain, { yPercent: -100, duration: 0.54, ease: 'expo.inOut' }, 0.13);

    return () => {
      window.clearTimeout(refreshId);
      tl.kill();
    };
  }, [pathname]);

  return (
    <RouteTransitionContext.Provider value={{ navigate }}>
      {children}

      {/* Next-Page Band Expansion Overlay (Despre Note 07) */}
      <div
        ref={bandExpandRef}
        aria-hidden="true"
        style={{ opacity: 0, clipPath: 'inset(100% 0px 0px 0px)' }}
        className="pointer-events-none fixed inset-0 z-[92] flex items-center justify-center bg-lime text-carbon will-change-[clip-path,opacity]"
      >
        <span
          ref={bandLabelRef}
          className="font-display-bta text-5xl tracking-wide text-carbon opacity-0 sm:text-7xl"
        >
          {targetLabel}
        </span>
      </div>

      {/* Dual Layered Curtain for standard nav transitions */}
      <div
        ref={limeCurtainRef}
        aria-hidden="true"
        style={{ transform: 'translate3d(0, 100%, 0)' }}
        className="pointer-events-none fixed inset-0 z-[89] bg-lime will-change-transform"
      />
      <div
        ref={darkCurtainRef}
        aria-hidden="true"
        style={{ transform: 'translate3d(0, 100%, 0)' }}
        className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center border-t-4 border-lime bg-carbon will-change-transform"
      >
        <span
          ref={labelRef}
          className="font-display-bta text-4xl tracking-wider text-lime opacity-0 sm:text-6xl"
        >
          {`>_ ${targetLabel}`}
        </span>
      </div>
    </RouteTransitionContext.Provider>
  );
}
