'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowLeft, Check } from 'lucide-react';
import { siteContent } from '@/data/content';
import { ensureTallyScript } from '@/lib/tally';
import { BtaLogo } from '@/components/BtaLogo';
import { useRouteTransition } from '@/components/motion/RouteTransitionProvider';
import { Footer } from '@/components/Footer';

/**
 * Dedicated `/inscriere` Page — Pure White #FFFFFF (strictly per Brandbook p. 12 for forms)
 * Upgraded with Figma Case Study (3:1632, 3:1652–3:1661) staggered entrance choreography.
 */
export default function InscrierePage() {
  const { registration, tally } = siteContent;
  const { navigate } = useRouteTransition();
  const [submittedPreview, setSubmittedPreview] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const formId = tally.formId.trim();

  useEffect(() => {
    if (!formId) return;
    void ensureTallyScript().then(() => {
      window.Tally?.loadEmbeds?.();
    });
  }, [formId]);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const metaItems = el.querySelectorAll<HTMLElement>('[data-meta-rise]');
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: 32, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.72, ease: 'power3.out' }
      );
      if (metaItems.length) {
        gsap.fromTo(
          metaItems,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.56, delay: 0.16, stagger: 0.08, ease: 'power3.out' }
        );
      }
    }, el);
    return () => ctx.revert();
  }, []);

  const handlePreviewSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) {
      e.currentTarget.reportValidity();
      return;
    }
    setSubmittedPreview(true);
  };

  return (
    <main
      data-header-surface="white"
      data-surface="light"
      className="relative z-20 min-h-screen bg-pureWhite text-carbon"
    >
      <div className="mx-auto max-w-3xl px-4 pb-24 pt-28 sm:px-6 sm:pt-36">
        <button
          type="button"
          onClick={() => navigate('/')}
          style={{ '--underline-color': '#05193B' } as React.CSSProperties}
          className="bta-underline-draw inline-flex items-center gap-2 font-mono text-xs text-navy transition-colors hover:text-carbon"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Înapoi la pagina principală</span>
        </button>

        {/* Pure White Form Card matching Brandbook p. 12 */}
        <div
          ref={cardRef}
          className="mt-8 rounded-bta border border-carbon/15 bg-pureWhite p-6 shadow-[0_14px_44px_rgba(26,26,26,0.06)] sm:p-10"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-carbon/10 pb-6">
            <BtaLogo surface="white" variant="full" className="w-[148px]" />
            <span className="font-mono text-xs text-navy">
              {registration.eyebrow}
            </span>
          </div>

          <h1 className="font-display-bta mt-6 text-left text-[clamp(2.4rem,5.2vw,3.8rem)] leading-[1.12] text-carbon">
            {registration.title}
          </h1>
          <p className="mt-2 font-sans text-base text-carbon/80">
            {registration.subtitle}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl bg-cream/70 p-4 sm:grid-cols-3">
            {registration.highlights.map((h) => (
              <div key={h.label} data-meta-rise>
                <p className="font-mono text-[11px] uppercase text-navy">
                  {h.label}
                </p>
                <p className="mt-0.5 font-sans text-sm font-bold text-carbon">
                  {h.value}
                </p>
              </div>
            ))}
          </div>

          {formId ? (
            <div className="mt-8">
              <iframe
                data-tally-src={`https://tally.so/embed/${formId}?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1`}
                src={`https://tally.so/embed/${formId}?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1`}
                loading="lazy"
                width="100%"
                height="580"
                title="Formular de înscriere Business Tech Academy (Tally)"
                className="w-full border-0"
              />
            </div>
          ) : submittedPreview ? (
            <div
              role="status"
              className="mt-8 rounded-2xl border border-carbon/20 bg-cream p-6 sm:p-8"
            >
              <div className="flex items-start gap-4">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-carbon text-lime">
                  <Check className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display-bta text-2xl text-carbon sm:text-3xl">
                    PREVIEW VALIDAT (MOD TALLY PLACEHOLDER)
                  </h2>
                  <p className="mt-2 font-sans text-sm leading-relaxed text-carbon/85">
                    Când formularul tău Tally este gata, adaugă ID-ul în{' '}
                    <code className="rounded bg-carbon/10 px-1.5 py-0.5 font-mono text-xs">
                      src/data/content.ts → siteContent.tally.formId
                    </code>{' '}
                    iar această pagină va afișa automat formularul live Tally + toate butoanele CTA vor deschide popup-ul Tally.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedPreview(false)}
                    className="mt-4 rounded-lg bg-carbon px-4 py-2 font-mono text-xs text-lime hover:bg-navy"
                  >
                    Resetează preview-ul
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handlePreviewSubmit} className="mt-8 space-y-5">
              <div className="rounded-xl border border-navy/20 bg-navy/[0.04] px-4 py-3 font-mono text-xs text-navy">
                {'Tally Ready · Placeholder activ. Pune ID-ul formularului Tally în src/data/content.ts (siteContent.tally.formId).'}
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="bta-name" className="block font-sans text-sm font-bold text-carbon">
                    Nume complet *
                  </label>
                  <input
                    id="bta-name"
                    name="name"
                    type="text"
                    required
                    minLength={2}
                    autoComplete="name"
                    placeholder="Ex: Andrei Popescu"
                    className="bta-input mt-2 w-full rounded-xl border border-carbon/25 bg-pureWhite px-4 py-3 font-sans text-sm text-carbon focus:border-navy focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="bta-faculty" className="block font-sans text-sm font-bold text-carbon">
                    Facultate *
                  </label>
                  <input
                    id="bta-faculty"
                    name="faculty"
                    type="text"
                    required
                    minLength={2}
                    placeholder="Ex: UPB Automatică / UniBuc FMI"
                    className="bta-input mt-2 w-full rounded-xl border border-carbon/25 bg-pureWhite px-4 py-3 font-sans text-sm text-carbon focus:border-navy focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="bta-email" className="block font-sans text-sm font-bold text-carbon">
                    Email *
                  </label>
                  <input
                    id="bta-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="nume@student.ro"
                    className="bta-input mt-2 w-full rounded-xl border border-carbon/25 bg-pureWhite px-4 py-3 font-sans text-sm text-carbon focus:border-navy focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="bta-profile" className="block font-sans text-sm font-bold text-carbon">
                    GitHub / LinkedIn (opțional)
                  </label>
                  <input
                    id="bta-profile"
                    name="profile"
                    type="url"
                    placeholder="https://github.com/..."
                    className="bta-input mt-2 w-full rounded-xl border border-carbon/25 bg-pureWhite px-4 py-3 font-sans text-sm text-carbon focus:border-navy focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="bta-motivation" className="block font-sans text-sm font-bold text-carbon">
                  Ce vrei să construiești sau să înveți la BTA? *
                </label>
                <textarea
                  id="bta-motivation"
                  name="motivation"
                  rows={3}
                  required
                  minLength={10}
                  placeholder="Spune-ne pe scurt ce te motivează..."
                  className="bta-input mt-2 w-full rounded-xl border border-carbon/25 bg-pureWhite px-4 py-3 font-sans text-sm text-carbon focus:border-navy focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-carbon/10 pt-5">
                <span className="font-mono text-xs text-carbon/65">
                  Powered by Tally · 0 RON
                </span>
                <button
                  type="submit"
                  className="bta-btn-ovra rounded-lg border-carbon bg-carbon px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-wider text-lime hover:border-navy hover:bg-navy hover:text-cream"
                >
                  <span>Trimite preview aplicație →</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      <Footer />
    </main>
  );
}
