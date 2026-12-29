import { HeroSection } from '@/components/home/HeroSection';
import { VelocityMarquee } from '@/components/motion/VelocityMarquee';
import { OverviewSection } from '@/components/home/OverviewSection';
import { ProgramBentoSection } from '@/components/home/ProgramBentoSection';
import { RoadmapSection } from '@/components/home/RoadmapSection';
import { MentorsPartnersSection } from '@/components/home/MentorsPartnersSection';
import { SocialsStackSection } from '@/components/home/SocialsStackSection';
import { ClosingCtaSection } from '@/components/home/ClosingCtaSection';
import { Footer } from '@/components/Footer';

export default function HomePage() {
  return (
    <main className="overflow-x-clip">
      <HeroSection />

      {/* Strict bta-draft-3 Note 04 Crossed X-Tapes (Acasă ONLY) */}
      <VelocityMarquee
        className="bg-[#080a09] pb-28 sm:pb-36"
        surface="carbon"
        frontItems={[
          'PROTOTIP MVP',
          'MENTORAT 1-LA-1',
          'DEMO DAY',
          'VALIDARE',
          'PITCH',
        ]}
        backItems={[
          'Validare reală pe piață',
          'VIP România',
          'De la cod la business',
        ]}
      />

      <OverviewSection />
      <ProgramBentoSection />
      <RoadmapSection />
      <MentorsPartnersSection />
      <SocialsStackSection />
      <ClosingCtaSection />
      <Footer fromLime />
    </main>
  );
}
