'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Scissors } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface TicketPerforationTransitionProps {
  topColor?: string;
  bottomColor?: string;
}

/**
 * `bta-draft-3` Proposal 04 · Echipă Note 04 — Ticket-Perforation Tear Transition:
 * Semicircular scalloped perforation notches + dashed tear line + scissors icon gliding
 * `translateX(0 -> 100%)` scrubbed by scroll while the tear gap separates (`0 -> 8px`)!
 */
export function TicketPerforationTransition({
  topColor = '#FFF7DC',
  bottomColor = '#05193B',
}: TicketPerforationTransitionProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const scissorsRef = useRef<HTMLDivElement | null>(null);
  const gapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const scissors = scissorsRef.current;
    const gap = gapRef.current;
    if (!wrap || !scissors || !gap) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      scissors.style.left = '50%';
      gap.style.height = '6px';
      return;
    }

    const st = ScrollTrigger.create({
      trigger: wrap,
      start: 'top 92%',
      end: 'bottom 25%',
      scrub: 0.25,
      onUpdate: (self) => {
        const p = self.progress;
        scissors.style.left = `${(p * 96 + 2).toFixed(2)}%`;
        gap.style.height = `${(p * 10).toFixed(1)}px`;
      },
    });

    return () => st.kill();
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="relative z-20 w-full select-none overflow-hidden"
      style={{ backgroundColor: bottomColor }}
    >
      {/* Top scalloped edge belonging to the Cream section */}
      <div
        style={{ backgroundColor: topColor }}
        className="relative h-7 w-full"
      >
        <div
          className="absolute inset-x-0 -bottom-2.5 h-5 w-full"
          style={{
            backgroundImage: `radial-gradient(circle at 12px 12px, ${bottomColor} 7px, transparent 7.5px)`,
            backgroundSize: '24px 20px',
            backgroundRepeat: 'repeat-x',
          }}
        />
      </div>

      {/* Expanding Tear Gap with Dashed Perforation Line + Scroll-Scrubbed Scissors */}
      <div className="relative flex w-full items-center" style={{ backgroundColor: bottomColor }}>
        <div
          ref={gapRef}
          style={{ height: '0px' }}
          className="w-full transition-[height] duration-75"
        />
        <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-lime/55" />
        <div
          ref={scissorsRef}
          style={{ left: '2%' }}
          className="pointer-events-none absolute top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-lime bg-[#121212] text-lime shadow-[0_6px_18px_rgba(0,0,0,0.45)]"
        >
          <Scissors className="h-4 w-4" />
        </div>
      </div>

      <div className="h-6 w-full" style={{ backgroundColor: bottomColor }} />
    </div>
  );
}
