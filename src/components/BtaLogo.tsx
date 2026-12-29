import { siteContent } from '@/data/content';
import type { HeaderSurface } from '@/store/useSceneStore';

interface BtaLogoProps {
  surface?: HeaderSurface;
  variant?: 'full' | 'simple' | 'mark';
  className?: string;
}

/**
 * Brandbook p. 16-17 compliant surface-matched BTA Logo:
 * - Carbon -> Bej cu lime
 * - Navy -> Alb cu lime
 * - Cream / White -> Grafit cu portocaliu
 * - Lime / Orange -> BTA grafit simplu
 */
export function BtaLogo({
  surface = 'carbon',
  variant = 'full',
  className = 'w-[140px]',
}: BtaLogoProps) {
  const { logos } = siteContent.assets;

  let src = logos.carbonFull;
  if (variant === 'mark') {
    src =
      surface === 'cream' || surface === 'white'
        ? logos.markOrange
        : logos.markLime;
  } else if (variant === 'simple' || surface === 'lime' || surface === 'orange') {
    src = logos.accentSimple;
  } else if (surface === 'navy') {
    src = logos.navyFull;
  } else if (surface === 'cream' || surface === 'white') {
    src = logos.creamFull;
  } else {
    src = logos.carbonFull;
  }

  return (
    <img
      src={src}
      alt="Business Tech Academy"
      draggable={false}
      className={`h-auto select-none object-contain ${className}`}
    />
  );
}
