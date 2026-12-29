'use client';

import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { siteContent } from '@/data/content';
import { AsciiRainCanvas } from '@/components/motion/AsciiRainCanvas';
import { LiveTerminal } from '@/components/contact/LiveTerminal';
import { ScanlineTransition } from '@/components/motion/ScanlineTransition';
import { TallyButton } from '@/components/TallyButton';
import { Footer } from '@/components/Footer';

const HEADING_TEXT = 'HAI SĂ VORBIM';
const CMD_SLUGS = ['> pm', '> corporate', '> pr'] as const;

/**
 * Strict `bta-draft-3` Proposal 05 · Contact:
 * - Dark Hero with live `AsciiRainCanvas`, typed `HAI SĂ VORBIM`, and frosted dark-green `LiveTerminal`.
 * - CRT `ScanlineTransition` into Cream.
 * - `>_ ls ./echipa --contact` hover-inverting rows + full-width deep Navy `APLICĂ DIRECT LA EDIȚIA 2026` card.
 * - ASCII Ocean Footer.
 */
export default function ContactPage() {
  const { contact } = siteContent;
  const [typedLen, setTypedLen] = useState(HEADING_TEXT.length);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setTypedLen(HEADING_TEXT.length);
      return;
    }

    setTypedLen(0);
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setTypedLen(i);
      if (i >= HEADING_TEXT.length) {
        window.clearInterval(id);
      }
    }, 70);

    return () => window.clearInterval(id);
  }, []);

  const copyAddress = async (email: string) => {
    try {
      await navigator.clipboard?.writeText(email);
      setCopiedEmail(email);
      window.setTimeout(() => setCopiedEmail(null), 1500);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  const visibleText = HEADING_TEXT.slice(0, typedLen);
  const prefixText = visibleText.slice(0, 7);
  const accentText = visibleText.slice(7);

  return (
    <main className="overflow-x-clip">
      <section
        data-header-surface="carbon"
        className="relative z-20 overflow-clip bg-[#121212] pb-24 pt-32 text-cream sm:pb-32 sm:pt-40"
      >
        <AsciiRainCanvas />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-16">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs text-lime sm:text-sm">
                {contact.eyebrow}
              </p>

              <h1
                aria-label={HEADING_TEXT}
                className="font-display-bta mt-3 min-h-[1.15em] text-left text-[clamp(3.6rem,8.4vw,6.8rem)] leading-[1.04] text-[#f3e6c4]"
              >
                <span>{prefixText}</span>
                <span className="text-lime">{accentText}</span>
                <span
                  aria-hidden="true"
                  className="bta-caret-blink ml-1.5 inline-block h-[0.78em] w-[0.34em] translate-y-[0.04em] bg-lime"
                />
              </h1>

              <p className="mt-5 max-w-lg font-sans text-lg leading-relaxed text-[#f3e6c4]/85">
                {contact.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs text-[#f3e6c4]/65">
                <span>{`>_ ${contact.location}`}</span>
                <span className="text-lime">EDIȚIA 2026</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <LiveTerminal />
            </div>
          </div>
        </div>
      </section>

      <ScanlineTransition />

      <section
        data-header-surface="cream"
        data-surface="light"
        className="relative z-20 bg-cream py-20 text-carbon sm:py-28"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold text-navy sm:text-sm">
                {'>_ ls ./echipa --contact'}
              </p>
              <h2 className="font-display-bta mt-2 text-left text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.08] text-carbon">
                PERSOANE DE CONTACT
              </h2>
            </div>
            <span className="font-mono text-xs text-carbon/60">
              {`0${contact.coordinators.length} intrări · click pentru copiere`}
            </span>
          </div>

          <span className="sr-only" aria-live="polite">
            {copiedEmail ? `Adresa ${copiedEmail} a fost copiată în clipboard.` : ''}
          </span>

          <div className="mt-10 overflow-hidden rounded-[24px] border border-carbon/20 bg-pureWhite/85 shadow-[0_20px_50px_rgba(26,26,26,0.06)]">
            {contact.coordinators.map((person, idx) => {
              const isCopied = copiedEmail === person.email;
              const slug = CMD_SLUGS[idx] ?? `> role-${idx + 1}`;

              return (
                <div
                  key={person.role}
                  className={`bta-contact-row grid grid-cols-1 items-center gap-4 px-6 py-6 transition-colors duration-150 sm:px-8 lg:grid-cols-12 ${
                    idx > 0 ? 'border-t border-carbon/15' : ''
                  }`}
                >
                  <div className="lg:col-span-2">
                    <span
                      data-row-prompt
                      className="font-mono text-sm font-bold text-navy transition-colors duration-150"
                    >
                      {slug}
                    </span>
                  </div>

                  <div className="lg:col-span-4">
                    <h3 className="font-display-bta text-left text-2xl leading-tight sm:text-3xl">
                      {person.name}
                    </h3>
                    <p
                      data-row-muted
                      className="mt-1 font-sans text-xs text-carbon/70 transition-colors duration-150 sm:text-sm"
                    >
                      {person.role}
                    </p>
                  </div>

                  <div className="lg:col-span-2">
                    <p
                      data-row-muted
                      className="whitespace-nowrap font-mono text-xs text-carbon/70 transition-colors duration-150"
                    >
                      {person.phone}
                    </p>
                  </div>

                  <div className="flex min-w-0 lg:col-span-4 lg:justify-end">
                    <button
                      type="button"
                      data-row-chip
                      data-copied={isCopied ? 'true' : 'false'}
                      onClick={() => copyAddress(person.email)}
                      className={`inline-flex max-w-full items-center gap-2 rounded-lg border px-3.5 py-2 font-mono text-xs font-semibold transition-all duration-150 active:scale-[0.97] ${
                        isCopied
                          ? 'border-lime bg-lime text-[#121212]'
                          : 'border-carbon/25 bg-transparent text-carbon'
                      }`}
                    >
                      <span className="truncate">
                        {isCopied ? '✓ COPIAT' : person.email}
                      </span>
                      {isCopied ? (
                        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="relative mt-10 overflow-hidden rounded-[28px] bg-navy p-8 text-cream shadow-[0_24px_60px_rgba(5,25,59,0.2)] sm:p-12">
            <div
              aria-hidden="true"
              className="bta-ambient-lime pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-45"
            />
            <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="font-mono text-xs text-lime">
                  {'>_ ești student cu background tehnic?'}
                </p>
                <h2 className="font-display-bta mt-3 text-[clamp(2.4rem,5vw,4.4rem)] leading-[1.04] text-pureWhite">
                  APLICĂ DIRECT LA EDIȚIA 2026
                </h2>
                <p className="mt-3 font-sans text-sm leading-relaxed text-[#f3e6c4]/85 sm:text-base">
                  3 săptămâni aplicate, mentorat 1-la-1 cu fondatori și Demo Day live. Durează doar 3 minute și participarea este 100% gratuită (0 RON).
                </p>
              </div>

              <div className="shrink-0">
                <TallyButton
                  label="DESCHIDE FORMULARUL"
                  variant="limeSolid"
                  className="px-7 py-4"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
