'use client';

import { ArrowLeft } from 'lucide-react';
import { SceneAnchor } from '@/scene/SceneAnchor';
import { useRouteTransition } from '@/components/motion/RouteTransitionProvider';

export default function NotFound() {
  const { navigate } = useRouteTransition();

  return (
    <main
      data-header-surface="carbon"
      className="relative z-10 flex min-h-[100svh] flex-col items-center justify-center overflow-clip bg-pureBlack px-4 text-center text-cream"
    >
      <div
        aria-hidden="true"
        className="bta-ambient-lime pointer-events-none absolute -right-24 top-12 h-80 w-80 rounded-full opacity-45"
      />
      <div
        aria-hidden="true"
        className="bta-ambient-orange pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full opacity-45"
      />

      <SceneAnchor
        id="notfound-neon"
        className="h-[220px] w-[280px] sm:h-[260px] sm:w-[340px]"
      />

      <p className="mt-4 font-mono text-xs text-lime">{'>_ error 404'}</p>
      <h1 className="font-display-bta mt-2 text-[clamp(3rem,8vw,6.2rem)] leading-[1.1] text-cream">
        PAGINA NU EXISTĂ
      </h1>
      <p className="mt-3 max-w-md font-sans text-base text-cream/80">
        Link-ul nu a putut fi compilat. Revino la pagina principală Business Tech Academy.
      </p>

      <button
        type="button"
        onClick={() => navigate('/')}
        className="bta-btn-ovra mt-8 rounded-lg border-lime bg-lime px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-wider text-carbon hover:border-cream hover:bg-cream"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Înapoi acasă</span>
      </button>
    </main>
  );
}
