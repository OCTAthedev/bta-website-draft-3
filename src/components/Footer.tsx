'use client';

import { useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy } from 'lucide-react';
import { siteContent } from '@/data/content';
import { withBasePath } from '@/lib/basePath';
import { useSceneStore } from '@/store/useSceneStore';
import { useRouteTransition } from './motion/RouteTransitionProvider';
import { AsciiOceanCanvas } from './motion/AsciiOceanCanvas';

interface FooterProps {
  fromLime?: boolean;
}

/**
 * Exact `bta-draft-3` Shared Footer · ASCII Ocean (`10:59`, Note 13):
 * - `#0d0d0d` surface, Lime `< LET'S DEBUG THE FUTURE >` sign-off + edition metadata.
 * - Clean 3 columns (`BTA` + copy-email chip, `>_ pagini`, `>_ organizație`).
 * - Interactive `184×20` ASCII Ocean Canvas (Waterfall Stop 07 splash target).
 * - `#0a140a` legal bar with solid Lime `ÎNAPOI SUS ↑` pill.
 */
export function Footer({ fromLime = false }: FooterProps) {
  const { navigate } = useRouteTransition();
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard?.writeText(siteContent.contact.generalEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${siteContent.contact.generalEmail}`;
    }
  };

  const scrollToTop = () => {
    const lenis = useSceneStore.getState().lenis;
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative z-20 bg-[#0d0d0d]">
      <footer
        data-header-surface="carbon"
        className={`relative overflow-clip bg-[#0d0d0d] text-cream ${
          fromLime ? 'pt-20 sm:pt-24' : 'border-t border-cream/10 pt-20 sm:pt-24'
        }`}
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-16">
          {/* Top Sign-off Row */}
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-cream/12 pb-8">
            <p className="font-mono text-xl font-bold tracking-tight text-lime sm:text-2xl md:text-[30px]">
              {siteContent.brand.tagline}
            </p>
            <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#8c8a80]">
              EDIȚIA 2026 · BUCUREȘTI / HYBRID
            </span>
          </div>

          {/* 3-Column Figma Layout */}
          <div className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
            <div className="space-y-3.5 lg:col-span-5">
              <p className="font-display-bta text-[40px] leading-[0.9] text-[#f3e6c4]">
                BTA
              </p>
              <p className="max-w-sm font-sans text-sm leading-relaxed text-[#f3e6c4]/75">
                Programul gratuit care transformă studenții pasionați de tehnologie în fondatori.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className={`inline-flex items-center gap-2.5 rounded-md border px-3 py-2 font-mono text-[11px] transition-all duration-200 active:scale-[0.97] ${
                    copied
                      ? 'border-lime bg-lime font-semibold text-[#121212]'
                      : 'border-[#f3e6c4]/25 bg-transparent text-[#f3e6c4] hover:border-lime hover:text-lime'
                  }`}
                >
                  <span>
                    {copied ? '✓ COPIAT ÎN CLIPBOARD' : siteContent.contact.generalEmail}
                  </span>
                  {copied ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                  )}
                </button>
                <span className="sr-only" aria-live="polite">
                  {copied ? 'Adresa de email a fost copiată în clipboard.' : ''}
                </span>
              </div>
            </div>

            <div className="lg:col-span-3">
              <p className="font-mono text-[11px] font-medium tracking-[0.04em] text-lime">
                {'>_ pagini'}
              </p>
              <ul className="mt-3.5 space-y-2.5">
                {siteContent.navigation.map((item) => (
                  <li key={item.href}>
                    <a
                      href={withBasePath(item.href)}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                        e.preventDefault();
                        navigate(item.href);
                      }}
                      className="bta-underline-draw font-sans text-sm text-[#f3e6c4]/80 transition-colors hover:text-lime"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4">
              <p className="font-mono text-[11px] font-medium tracking-[0.04em] text-lime">
                {'>_ organizație'}
              </p>
              <ul className="mt-3.5 space-y-2.5">
                <li>
                  <a
                    href={siteContent.brand.vipUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bta-underline-draw inline-flex items-center gap-1.5 font-sans text-sm text-[#f3e6c4]/80 transition-colors hover:text-lime"
                  >
                    <span>VIP România →</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href={withBasePath('/inscriere')}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                      e.preventDefault();
                      navigate('/inscriere');
                    }}
                    className="bta-underline-draw inline-flex items-center gap-1.5 font-sans text-sm text-[#f3e6c4]/80 transition-colors hover:text-lime"
                  >
                    <span>Înscriere →</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Interactive 184×20 ASCII Ocean Canvas (Waterfall Stop 07 splash target) */}
        <div className="mt-8 w-full">
          <AsciiOceanCanvas />
        </div>

        {/* Legal Bar (#0a140a) + Solid Lime ÎNAPOI SUS ↑ Pill */}
        <div className="bg-[#0a140a]">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-4.5 sm:px-6 md:px-10 lg:px-16">
            <span className="font-mono text-[10px] font-medium tracking-[0.04em] text-lime/75">
              © 2026 BUSINESS TECH ACADEMY · UN PROIECT VIP ROMÂNIA
            </span>

            <button
              type="button"
              onClick={scrollToTop}
              className="group inline-flex items-center gap-1.5 rounded-full bg-lime px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-[0.04em] text-[#121212] transition-transform duration-200 hover:scale-[1.03] active:scale-95"
            >
              <span>ÎNAPOI SUS</span>
              <ArrowUp className="bta-arrow-bob-up h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
