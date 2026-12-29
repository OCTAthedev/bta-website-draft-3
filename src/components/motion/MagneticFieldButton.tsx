'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { withBasePath } from '@/lib/basePath';

interface MagneticFieldButtonProps {
  label: string;
  sublabel?: string;
  onClick?: () => void;
  href?: string;
  variant?: 'carbonOnLime' | 'limeOnDark';
  className?: string;
}

/**
 * Figma Spec 12 (Nodes 3:433–3:438) — Magnetic CTA Inside Rotating Dashed Field:
 * - Outer dashed orbital ring rotates continuously and breathes (`scale 1 -> 1.06`).
 * - Inner circular button tracks the pointer inside the field with TRUE spring physics
 *   (`stiffness: 150, damping: 12, mass: 1`) and squishes (`scaleX: 1.08, scaleY: 0.92`) on press!
 */
export function MagneticFieldButton({
  label,
  sublabel,
  onClick,
  href,
  variant = 'carbonOnLime',
  className = '',
}: MagneticFieldButtonProps) {
  const fieldRef = useRef<HTMLDivElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | HTMLAnchorElement | null>(null);
  const [pressed, setPressed] = useState(false);

  const springRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    tx: 0,
    ty: 0,
    sx: 1,
    sy: 1,
    vsx: 0,
    vsy: 0,
    tsx: 1,
    tsy: 1,
  });

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let rafId = 0;
    let last = performance.now();
    const stiffness = 150;
    const damping = 12;

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;

      const s = springRef.current;
      // Position spring (stiffness 150, damping 12)
      s.vx += ((s.tx - s.x) * stiffness - s.vx * damping) * dt;
      s.vy += ((s.ty - s.y) * stiffness - s.vy * damping) * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      // Squash & stretch spring (stiffness 220, damping 15)
      s.vsx += ((s.tsx - s.sx) * 220 - s.vsx * 15) * dt;
      s.vsy += ((s.tsy - s.sy) * 220 - s.vsy * 15) * dt;
      s.sx += s.vsx * dt;
      s.sy += s.vsy * dt;

      const btn = btnRef.current;
      if (btn) {
        btn.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) scaleX(${s.sx.toFixed(4)}) scaleY(${s.sy.toFixed(4)})`;
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const field = fieldRef.current;
    if (!field) return;
    const rect = field.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    // Clamp offset strictly inside the dashed magnetic field radius
    const maxOffset = 34;
    const dx = Math.max(-maxOffset, Math.min(maxOffset, (e.clientX - cx) * 0.34));
    const dy = Math.max(-maxOffset, Math.min(maxOffset, (e.clientY - cy) * 0.34));
    springRef.current.tx = dx;
    springRef.current.ty = dy;
  };

  const handlePointerLeave = () => {
    springRef.current.tx = 0;
    springRef.current.ty = 0;
    springRef.current.tsx = 1;
    springRef.current.tsy = 1;
    setPressed(false);
  };

  const handlePointerDown = () => {
    setPressed(true);
    // Figma Spec 12 press squish
    springRef.current.tsx = 1.09;
    springRef.current.tsy = 0.91;
  };

  const handlePointerUp = () => {
    setPressed(false);
    springRef.current.tsx = 1;
    springRef.current.tsy = 1;
  };

  const isDarkBtn = variant === 'carbonOnLime';
  const ringStroke = isDarkBtn ? 'rgba(26, 26, 26, 0.38)' : 'rgba(198, 254, 51, 0.42)';
  const btnColors = isDarkBtn
    ? 'bg-carbon text-lime shadow-[0_24px_64px_rgba(26,26,26,0.34)] hover:bg-navy hover:text-cream'
    : 'bg-lime text-carbon shadow-[0_20px_60px_rgba(198,254,51,0.34)] hover:bg-cream hover:text-carbon';

  const innerContent = (
    <>
      <ArrowUpRight
        className={`h-7 w-7 transition-transform duration-300 ${
          pressed ? 'scale-90' : 'group-hover:-translate-y-1 group-hover:translate-x-1'
        }`}
        aria-hidden="true"
      />
      <span className="mt-1.5 font-display-bta text-2xl tracking-wide sm:text-[26px]">
        {label}
      </span>
      {sublabel && (
        <span className="mt-0.5 font-mono text-[10px] uppercase tracking-widest opacity-75">
          {sublabel}
        </span>
      )}
    </>
  );

  return (
    <div
      ref={fieldRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative grid h-[240px] w-[240px] place-items-center sm:h-[268px] sm:w-[268px] ${className}`}
    >
      {/* Rotating & breathing dashed magnetic orbit ring (Figma 3:434) */}
      <svg
        viewBox="0 0 280 280"
        fill="none"
        aria-hidden="true"
        className="bta-orbit-spin pointer-events-none absolute inset-0 h-full w-full will-change-transform"
      >
        <circle
          cx="140"
          cy="140"
          r="134"
          stroke={ringStroke}
          strokeWidth="1.5"
          strokeDasharray="6 8"
        />
      </svg>

      {href ? (
        <a
          ref={btnRef as React.RefObject<HTMLAnchorElement>}
          href={withBasePath(href)}
          onClick={onClick}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          data-cursor="pointer"
          className={`group relative z-10 flex h-[176px] w-[176px] flex-col items-center justify-center rounded-full text-center transition-colors duration-300 will-change-transform sm:h-[196px] sm:w-[196px] ${btnColors}`}
        >
          {innerContent}
        </a>
      ) : (
        <button
          ref={btnRef as React.RefObject<HTMLButtonElement>}
          type="button"
          onClick={onClick}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          data-cursor="pointer"
          className={`group relative z-10 flex h-[176px] w-[176px] flex-col items-center justify-center rounded-full text-center transition-colors duration-300 will-change-transform sm:h-[196px] sm:w-[196px] ${btnColors}`}
        >
          {innerContent}
        </button>
      )}
    </div>
  );
}
