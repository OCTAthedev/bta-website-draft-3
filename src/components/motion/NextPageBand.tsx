'use client';

import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useRouteTransition } from './RouteTransitionProvider';

interface NextPageBandProps {
  pageNumber: string;
  title: string;
  href: string;
}

/**
 * `bta-draft-3` Shared Next-Page Band (Despre Note 07):
 * Full-bleed Lime band that expands from its exact screen rectangle (`clip-path: inset(band) -> inset(0)`,
 * `500ms cubic-bezier(0.77, 0, 0.175, 1)`) into the destination page when clicked.
 */
export function NextPageBand({ pageNumber, title, href }: NextPageBandProps) {
  const { navigate } = useRouteTransition();
  const bandRef = useRef<HTMLElement | null>(null);

  const handleClick = () => {
    const rect = bandRef.current?.getBoundingClientRect() ?? null;
    navigate(href, { expandFromRect: rect });
  };

  return (
    <section
      ref={bandRef}
      data-header-surface="lime"
      data-surface="light"
      className="relative z-20 bg-lime text-carbon"
    >
      <button
        type="button"
        onClick={handleClick}
        data-cursor="view"
        data-cursor-label="Deschide ↗"
        className="group mx-auto flex w-full max-w-[1440px] items-center justify-between gap-6 px-4 py-14 text-left sm:px-6 sm:py-20 md:px-10"
      >
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-carbon/75">
            {`>_ pagina următoare · ${pageNumber}`}
          </p>
          <p className="font-display-bta mt-2 text-[clamp(2.8rem,7vw,6.2rem)] leading-[1.04] text-carbon transition-transform duration-300 group-hover:translate-x-2">
            {title}
          </p>
        </div>
        <span className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-carbon text-lime transition-transform duration-500 group-hover:scale-105 sm:h-28 sm:w-28">
          <ArrowUpRight className="bta-arrow-diag h-8 w-8 sm:h-10 sm:w-10" aria-hidden="true" />
        </span>
      </button>
    </section>
  );
}
