'use client';

import { useMemo } from 'react';

const RAMP = ' .:-=+*#%@';

interface AsciiPortraitProps {
  seed: string;
  color?: string;
  photoSrc?: string | null;
  alt?: string;
  cols?: number;
  rows?: number;
  className?: string;
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Shaded `46×26` ASCII bust portrait (` .:-=+*#%@`) matching `bta-draft-3` Mentori Note 05 & Echipă Note 02:
 * - Deterministic slight silhouette/lighting variations per person ID.
 * - Supports tint colors (Lime for Mentors, Department colors for Echipă Staff Badges).
 * - When `photoSrc` is present, cleanly crossfades (`300ms`) between photo and ASCII luminance on hover!
 */
export function AsciiPortrait({
  seed,
  color = '#c6f432',
  photoSrc = null,
  alt = '',
  cols = 42,
  rows = 24,
  className = '',
}: AsciiPortraitProps) {
  const ascii = useMemo(() => {
    const h = hashSeed(seed);
    const headTilt = ((h % 7) - 3) * 0.015;
    const shoulderW = 0.8 + ((h >> 3) % 5) * 0.04;
    const headR = 0.31 + ((h >> 6) % 4) * 0.015;
    const lightX = -0.45 + ((h >> 9) % 5) * 0.14;
    const lightY = -0.48;

    const lines: string[] = [];

    for (let r = 0; r < rows; r++) {
      let line = '';
      const ny = (r / (rows - 1)) * 2 - 1; // -1 top .. +1 bottom

      for (let c = 0; c < cols; c++) {
        const nx = ((c / (cols - 1)) * 2 - 1) * 1.15;

        // Head ellipse
        const hx = (nx - headTilt) / (headR * 0.92);
        const hy = (ny + 0.34) / (headR * 1.24);
        const headDist = hx * hx + hy * hy;

        // Neck rectangle/taper
        const inNeck = Math.abs(nx) < 0.14 && ny > -0.02 && ny < 0.36;

        // Shoulders dome
        const sx = nx / shoulderW;
        const sy = (ny - 0.95) / 0.68;
        const shoulderDist = sx * sx + sy * sy;

        let lum = 0;
        if (headDist <= 1) {
          const z = Math.sqrt(Math.max(0, 1 - headDist));
          const dot = Math.max(0.08, hx * lightX + hy * lightY + z * 0.78);
          // Subtle facial shadow accents (eyes/cheek)
          const brow = hy > -0.18 && hy < 0.04 && Math.abs(hx) < 0.55 ? -0.1 : 0;
          lum = Math.max(0.14, Math.min(0.99, dot * 0.92 + 0.12 + brow));
        } else if (shoulderDist <= 1 && ny > 0.24) {
          const z = Math.sqrt(Math.max(0, 1 - shoulderDist));
          const dot = Math.max(0.1, sx * lightX + sy * lightY + z * 0.75);
          // Collar V accent
          const collar = Math.abs(nx) < 0.18 && ny < 0.52 ? -0.15 : 0;
          lum = Math.max(0.16, Math.min(0.96, dot * 0.88 + 0.15 + collar));
        } else if (inNeck) {
          const nxNorm = nx / 0.14;
          const z = Math.sqrt(Math.max(0, 1 - nxNorm * nxNorm));
          lum = Math.max(0.12, Math.min(0.75, z * 0.52 - nxNorm * 0.2 + 0.16));
        } else {
          // Sparse ambient terminal speckles matching Figma 14:789
          const n = Math.sin(c * 12.9898 + r * 78.233 + h) * 43758.5453;
          const frac = n - Math.floor(n);
          lum = frac > 0.985 ? 0.14 : 0;
        }

        line += lum <= 0.02 ? ' ' : RAMP[Math.min(RAMP.length - 1, Math.floor(lum * RAMP.length))];
      }
      lines.push(line);
    }

    return lines.join('\n');
  }, [seed, cols, rows]);

  return (
    <div
      className={`group/portrait relative flex items-center justify-center overflow-hidden bg-[#121212] ${className}`}
    >
      <pre
        aria-hidden="true"
        style={{ color }}
        className={`select-none font-mono text-[4.8px] font-bold leading-[1.08] tracking-tight transition-opacity duration-300 sm:text-[5.4px] ${
          photoSrc ? 'opacity-100 group-hover/portrait:opacity-0' : 'opacity-100'
        }`}
      >
        {ascii}
      </pre>
      {photoSrc && (
        <img
          src={photoSrc}
          alt={alt}
          className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover/portrait:opacity-100"
        />
      )}
    </div>
  );
}
