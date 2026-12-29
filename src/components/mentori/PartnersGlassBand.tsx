'use client';

import { useState } from 'react';
import { Pause, Play } from 'lucide-react';

interface ShowcasePartner {
  id: string;
  label: string;
  sublabel?: string;
  tier: 'Main' | 'Tech' | 'Instituțional' | 'Media';
  mark: 'bcr' | 'orange' | 'bta' | 'aws' | 'github' | 'microsoft' | 'stripe' | 'upb' | 'ase' | 'startup' | 'profit' | 'biz';
}

const SHOWCASE_PARTNERS: ShowcasePartner[] = [
  { id: 'bcr', label: 'BCR · George', tier: 'Main', mark: 'bcr' },
  { id: 'orange', label: 'Orange România', tier: 'Main', mark: 'orange' },
  { id: 'bta', label: 'BTA Foundation', tier: 'Main', mark: 'bta' },
  { id: 'aws', label: 'AWS / Amazon', sublabel: 'Web Services', tier: 'Tech', mark: 'aws' },
  { id: 'github', label: 'GitHub', tier: 'Tech', mark: 'github' },
  { id: 'microsoft', label: 'Microsoft for', sublabel: 'Startups', tier: 'Tech', mark: 'microsoft' },
  { id: 'stripe', label: 'Stripe', tier: 'Tech', mark: 'stripe' },
  { id: 'upb', label: 'Universitatea', sublabel: 'Politehnica București', tier: 'Instituțional', mark: 'upb' },
  { id: 'ase', label: 'ASE București', tier: 'Instituțional', mark: 'ase' },
  { id: 'startup', label: 'Start-up.ro', tier: 'Media', mark: 'startup' },
  { id: 'profit', label: 'Profit.ro', tier: 'Media', mark: 'profit' },
  { id: 'biz', label: 'Revista Biz', tier: 'Media', mark: 'biz' },
];

function PartnerMark({ mark }: { mark: ShowcasePartner['mark'] }) {
  switch (mark) {
    case 'bcr':
      return (
        <span className="font-sans text-3xl font-bold tracking-tight text-pureWhite">
          g<span className="text-lime">.</span>
        </span>
      );
    case 'orange':
      return (
        <span className="flex h-10 w-10 items-end justify-center rounded bg-[#ff6600] p-1 font-sans text-[9px] font-bold leading-none text-pureWhite">
          orange™
        </span>
      );
    case 'bta':
      return (
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-6 w-6 rounded-md bg-lime" />
          <span className="font-display-bta text-2xl leading-none text-pureWhite">BTA</span>
        </span>
      );
    case 'aws':
      return (
        <span className="font-sans text-xl font-bold tracking-tight text-pureWhite">
          aws<span className="block h-[2px] w-9 rounded-full bg-[#ff9900]" />
        </span>
      );
    case 'github':
      return (
        <span className="grid h-10 w-10 place-items-center rounded-full bg-pureWhite font-mono text-sm font-black text-navy">
          GH
        </span>
      );
    case 'microsoft':
      return (
        <span className="grid h-9 w-9 grid-cols-2 gap-1" aria-hidden="true">
          <span className="bg-[#f25022]" />
          <span className="bg-[#7fba00]" />
          <span className="bg-[#00a4ef]" />
          <span className="bg-[#ffb900]" />
        </span>
      );
    case 'stripe':
      return (
        <span className="font-sans text-2xl font-extrabold tracking-tight text-pureWhite">
          stripe
        </span>
      );
    case 'upb':
      return (
        <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-[#f2c94c] bg-[#0c3c78] font-mono text-[10px] font-bold text-pureWhite">
          UPB
        </span>
      );
    case 'ase':
      return (
        <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-pureWhite/80 font-mono text-[10px] font-bold text-pureWhite">
          ASE
        </span>
      );
    case 'startup':
      return (
        <span className="font-sans text-lg font-bold tracking-tight text-pureWhite">
          Start-up<span className="text-lime">.ro</span>
        </span>
      );
    case 'profit':
      return (
        <span className="font-display-bta text-2xl tracking-wide text-pureWhite">
          PROFIT<span className="text-lime">.ro</span>
        </span>
      );
    case 'biz':
      return (
        <span className="font-serif text-3xl font-black italic leading-none text-pureWhite">
          Biz
        </span>
      );
  }
}

/**
 * Updated `bta-draft-3` Proposal 03 · Parteneri (`34:336` — `new_parteneri.png`):
 * - Deep Navy `#05193B` surface with vibrant glowing Cyan/Blue & Electric Lime orbs behind the lower strip!
 * - Giant Pure White `PARTENERII EDIȚIEI / [2026]` + glowing Lime pill `MAIN & TECH & MEDIA`.
 * - Full-bleed frosted glass horizontal strip (`bg-white/[0.08] border-y border-white/[0.18] backdrop-blur-xl`)
 *   refracting the glowing cyan & lime orbs behind crisp partner badges!
 */
export function PartnersGlassBand() {
  const [paused, setPaused] = useState(false);

  return (
    <section
      data-header-surface="navy"
      data-paused={paused ? 'true' : 'false'}
      className="relative z-20 overflow-clip bg-[#05193B] pb-24 pt-16 text-cream sm:pb-32 sm:pt-24"
    >
      {/* Vibrant Glowing Cyan, Indigo & Lime Orbs refracting through the Frosted Glass Strip (`new_parteneri.png`) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="bta-aurora-1 absolute left-[24%] top-[32%] h-[420px] w-[420px] rounded-full opacity-85"
          style={{
            background:
              'radial-gradient(circle, rgba(0, 198, 255, 0.88) 0%, rgba(12, 114, 245, 0.48) 46%, rgba(5,25,59,0) 74%)',
            filter: 'blur(78px)',
          }}
        />
        <div
          className="bta-aurora-2 absolute left-[46%] top-[44%] h-[380px] w-[380px] rounded-full opacity-70"
          style={{
            background:
              'radial-gradient(circle, rgba(72, 94, 255, 0.72) 0%, rgba(5,25,59,0) 72%)',
            filter: 'blur(82px)',
          }}
        />
        <div
          className="bta-aurora-3 absolute right-[14%] bottom-[2%] h-[400px] w-[400px] rounded-full opacity-85"
          style={{
            background:
              'radial-gradient(circle, rgba(198, 254, 51, 0.85) 0%, rgba(126, 186, 26, 0.35) 48%, rgba(5,25,59,0) 74%)',
            filter: 'blur(84px)',
          }}
        />
      </div>

      {/* Header Content */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-16">
        <p className="font-mono text-xs font-medium text-lime sm:text-sm">
          {'>_ parteneri'}
        </p>
        <h2 className="font-display-bta mt-3 text-left text-[clamp(3.2rem,7.2vw,6.4rem)] leading-[0.98] text-pureWhite">
          PARTENERII EDIȚIEI
          <br />
          [2026]
        </h2>

        <div className="mt-20 flex flex-wrap items-center justify-between gap-4 sm:mt-28">
          <span className="inline-flex items-center rounded-full bg-lime px-5 py-2 font-mono text-xs font-bold uppercase tracking-[0.06em] text-[#05193B] shadow-[0_0_32px_rgba(198,254,51,0.58)]">
            MAIN & TECH & MEDIA
          </span>

          <button
            type="button"
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
            className={`relative z-30 inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-1.5 font-mono text-[10px] font-semibold backdrop-blur-md transition-all active:scale-95 ${
              paused
                ? 'border-lime bg-lime text-[#05193B] shadow-[0_0_20px_rgba(198,254,51,0.4)]'
                : 'border-white/25 bg-white/[0.08] text-cream/90 hover:border-lime hover:text-lime'
            }`}
          >
            {paused ? (
              <Play className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Pause className="h-3 w-3" aria-hidden="true" />
            )}
            <span>{paused ? 'PLAY PARTENERI' : 'PAUZĂ PARTENERI'}</span>
          </button>
        </div>
      </div>

      {/* Full-Bleed Frosted Glass Partner Strip refracting Cyan & Lime Orbs underneath (`new_parteneri.png`) */}
      <div
        style={{
          backdropFilter: 'blur(22px) saturate(1.5)',
          WebkitBackdropFilter: 'blur(22px) saturate(1.5)',
        }}
        className="relative z-10 mt-6 w-full overflow-hidden border-y border-white/20 bg-white/[0.08] py-8 shadow-[0_24px_60px_rgba(0,0,0,0.28)]"
      >
        <div
          className="bta-marquee-left flex w-max items-start gap-12 px-8"
          style={
            {
              '--marquee-dur': '42s',
              animationPlayState: paused ? 'paused' : 'running',
            } as React.CSSProperties
          }
        >
          {[...SHOWCASE_PARTNERS, ...SHOWCASE_PARTNERS].map((partner, idx) => (
            <div
              key={`${partner.id}-${idx}`}
              className="group flex w-[132px] shrink-0 flex-col items-center text-center transition-transform duration-200 hover:-translate-y-1"
            >
              <div className="flex h-12 items-center justify-center">
                <PartnerMark mark={partner.mark} />
              </div>
              <p className="mt-3 font-sans text-xs font-medium leading-tight text-pureWhite/90">
                {partner.label}
                {partner.sublabel && (
                  <span className="block text-[11px] text-pureWhite/70">
                    {partner.sublabel}
                  </span>
                )}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
