import type { Metadata } from 'next';
import { Bai_Jamjuree, Barlow_Condensed, Fira_Code } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/Header';
import { SceneCanvasLoader } from '@/scene/SceneCanvasLoader';
import { MotionPreloader } from '@/components/motion/MotionPreloader';
import { RouteTransitionProvider } from '@/components/motion/RouteTransitionProvider';
import { ScrollProgressRail } from '@/components/motion/ScrollProgressRail';
import { CustomCursor } from '@/components/motion/CustomCursor';
import { withBasePath } from '@/lib/basePath';

const barlowCondensed = Barlow_Condensed({
  subsets: ['latin', 'latin-ext'],
  weight: ['700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const firaCode = Fira_Code({
  subsets: ['latin', 'latin-ext'],
  weight: ['500'],
  variable: '--font-mono',
  display: 'swap',
});

const baiJamjuree = Bai_Jamjuree({
  subsets: ['latin', 'latin-ext'],
  weight: ['500', '700'],
  variable: '--font-body',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Business Tech Academy (BTA) — De la cod la business în 3 săptămâni',
  description:
    'Business Tech Academy este programul gratuit VIP România care pregătește, în 3 săptămâni, studenții pasionați de tehnologie să fie fondatori.',
  icons: {
    icon: withBasePath('/brand/bta-favicon.png'),
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ro"
      className={`${barlowCondensed.variable} ${firaCode.variable} ${baiJamjuree.variable}`}
    >
      <body className="bg-carbon text-cream selection:bg-lime selection:text-carbon">
        {/* Figma Spec 01 rolling 0->100 counter + split-letter + Lime curtain preloader */}
        <MotionPreloader />

        {/* Figma Spec 04 & 07 spring morphing custom cursor (desktop fine-pointer only) */}
        <CustomCursor />

        {/* Single persistent WebGL 2 Canvas (z-[15], never unmounts across routes) */}
        <SceneCanvasLoader />

        {/* Modern Web Guidance CSS Scroll-Driven Progress Rail */}
        <ScrollProgressRail />

        {/* Subtle <=2.2% editorial film grain */}
        <div className="bta-grain" aria-hidden="true" />

        <RouteTransitionProvider>
          <Header />
          <div className="relative">{children}</div>
        </RouteTransitionProvider>
      </body>
    </html>
  );
}
