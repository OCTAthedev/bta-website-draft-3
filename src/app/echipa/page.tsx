'use client';

import { siteContent } from '@/data/content';
import { DotRippleCanvas } from '@/components/motion/DotRippleCanvas';
import { LanyardBadgeWall } from '@/components/echipa/LanyardBadgeWall';
import { TicketPerforationTransition } from '@/components/motion/TicketPerforationTransition';
import { BackstageFilmStrip } from '@/components/echipa/BackstageFilmStrip';
import { StripDisplayWord } from '@/components/motion/StripDisplayWord';
import { NextPageBand } from '@/components/motion/NextPageBand';
import { Footer } from '@/components/Footer';

/**
 * Exact Updated `bta-draft-3` Proposal 04 · Echipă (`steps/485/output.txt`):
 * - Dark Hero with live `DotRippleCanvas`.
 * - Cream section with frosted-glass hanging Staff ID Badges on colored lanyards (`10:3853`).
 * - Ticket-Perforation tear transition with scroll-scrubbed scissors.
 * - Warm Cream `ENERGIA DIN SALĂ` 3D Curved Cylindrical Gallery Ring (`27:321` — `new_echipa_gallery.png`) with top-right Lime glow!
 * - Expanding Lime `NextPageBand` (`05`, `HAI SĂ VORBIM`, `/contact`) -> ASCII Ocean Footer.
 */
export default function EchipaPage() {
  return (
    <main className="overflow-x-clip">
      <section
        data-header-surface="carbon"
        className="relative z-20 overflow-clip bg-[#121212] pb-20 pt-32 text-cream sm:pb-28 sm:pt-40"
      >
        <DotRippleCanvas />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-16">
          <p className="font-mono text-xs text-lime sm:text-sm">
            {'>_ comunitate · staff pass 2026'}
          </p>
          <StripDisplayWord
            as="h1"
            immediate
            text="CINE STĂ ÎN SPATELE BTA"
            accentWord="BTA"
            accentClassName="text-lime"
            className="font-display-bta mt-3 text-left text-[clamp(3rem,7.6vw,6.4rem)] leading-[1.08] text-[#f3e6c4]"
          />
          <p className="mt-5 max-w-2xl font-sans text-lg leading-relaxed text-[#f3e6c4]/85">
            Studenții voluntari din {siteContent.brand.vipName} care pun pe picioare ediția [2026], de la mentorat și parteneriate la experiența din sală.
          </p>
        </div>
      </section>

      {/* Cream Section: Frosted Glass Staff ID Badges on Lanyards (`10:3853`) */}
      <section
        data-header-surface="cream"
        data-surface="light"
        className="relative z-20 bg-cream py-20 text-carbon sm:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-16">
          <LanyardBadgeWall />
        </div>
      </section>

      {/* Ticket-Perforation Tear Divider into Backstage 3D Curved Gallery Ring */}
      <TicketPerforationTransition topColor="#FFF7DC" bottomColor="#F8F0D2" />

      {/* Updated `27:321` (`new_echipa_gallery.png`) 3D Curved Cylindrical Gallery Ring on Warm Cream */}
      <section
        data-header-surface="cream"
        data-surface="light"
        className="relative z-20 overflow-clip bg-[#F8F0D2] pb-24 pt-12 text-carbon sm:pb-32 sm:pt-16"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-[440px] w-[440px] rounded-full opacity-60"
          style={{
            background:
              'radial-gradient(circle, rgba(198,254,51,0.78) 0%, rgba(198,254,51,0.2) 45%, rgba(248,240,210,0) 74%)',
            filter: 'blur(64px)',
          }}
        />
        <BackstageFilmStrip />
      </section>

      <NextPageBand pageNumber="05" title="HAI SĂ VORBIM" href="/contact" />
      <Footer />
    </main>
  );
}
