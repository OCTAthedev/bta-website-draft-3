'use client';

import { useEffect, useRef } from 'react';

interface FloatingShaderPreviewProps {
  visible: boolean;
  imageSrc: string;
  title: string;
  tag: string;
  accent?: 'lime' | 'orange' | 'cobalt';
  pointer: { x: number; y: number };
}

/**
 * Figma Spec 08 (Node 3:327) — Lagged Tilted Cursor Shader Preview:
 * - Follows cursor with smooth spring lag (`stiffness: 120, damping: 14`) and tilts
 *   dynamically with horizontal cursor velocity (`±10deg`).
 * - Displays crisp Brandbook 3D object imagery over an ambient chromatic glow.
 */
export function FloatingShaderPreview({
  visible,
  imageSrc,
  title,
  tag,
  accent = 'lime',
  pointer,
}: FloatingShaderPreviewProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const targetRef = useRef(pointer);
  targetRef.current = pointer;

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;

    let x = targetRef.current.x;
    let y = targetRef.current.y;
    let vx = 0;
    let vy = 0;
    let rot = -6;
    let rafId = 0;
    let last = performance.now();

    const stiffness = 120;
    const damping = 14;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const tx = targetRef.current.x;
      const ty = targetRef.current.y;

      vx += ((tx - x) * stiffness - vx * damping) * dt;
      vy += ((ty - y) * stiffness - vy * damping) * dt;
      x += vx * dt;
      y += vy * dt;

      const targetRot = Math.max(-12, Math.min(12, -4 + vx * 0.015));
      rot += (targetRot - rot) * Math.min(1, dt * 10);

      if (cardRef.current) {
        cardRef.current.style.transform = `translate3d(${(x + 28).toFixed(1)}px, ${(y - 110).toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const glowClass =
    accent === 'orange'
      ? 'bg-[radial-gradient(circle,rgba(253,96,33,0.45)_0%,transparent_72%)]'
      : accent === 'cobalt'
        ? 'bg-[radial-gradient(circle,rgba(80,155,255,0.42)_0%,transparent_72%)]'
        : 'bg-[radial-gradient(circle,rgba(198,254,51,0.42)_0%,transparent_72%)]';

  return (
    <div
      ref={cardRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[75] hidden h-[230px] w-[192px] overflow-hidden rounded-2xl border border-lime/50 bg-carbon/92 p-3.5 shadow-[0_24px_56px_rgba(0,0,0,0.55)] backdrop-blur-md will-change-transform lg:block"
      style={{
        opacity: visible ? 1 : 0,
        scale: visible ? '1' : '0.86',
        transition: 'opacity 0.28s var(--bta-ease-out-expo), scale 0.38s var(--bta-ease-pop)',
      }}
    >
      <div className={`pointer-events-none absolute inset-0 ${glowClass}`} />
      <div className="relative z-10 flex h-full flex-col justify-between">
        <span className="font-mono text-[10px] uppercase tracking-wider text-lime">
          {tag}
        </span>
        <img
          src={imageSrc}
          alt=""
          draggable={false}
          className="mx-auto h-32 w-32 object-contain drop-shadow-[0_10px_22px_rgba(0,0,0,0.55)]"
        />
        <p className="truncate font-display-bta text-lg text-cream">{title}</p>
      </div>
    </div>
  );
}
