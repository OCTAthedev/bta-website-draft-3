'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { siteContent, TeamMember } from '@/data/content';
import { AsciiPortrait } from '@/components/mentori/AsciiPortrait';

const DEPTS = ['TOȚI', 'Management', 'Corporate', 'PR & Marketing', 'Tech & Design'] as const;

const DEPT_COLORS: Record<
  TeamMember['department'],
  { ribbon: string; ascii: string; dot: string }
> = {
  Management: { ribbon: '#c6f432', ascii: '#c6f432', dot: '#c6f432' },
  Corporate: { ribbon: '#f0522b', ascii: '#f0522b', dot: '#f0522b' },
  'PR & Marketing': { ribbon: '#2b4a9a', ascii: '#9db6ff', dot: '#2b4a9a' },
  'Tech & Design': { ribbon: '#5ee7ff', ascii: '#5ee7ff', dot: '#5ee7ff' },
};

const LANYARD_LENGTHS = [98, 156, 78, 138, 108, 142] as const;
const REST_ANGLES = [-3.5, 2.8, -2.0, 4.2, -3.0, 2.2] as const;

interface BadgePhysics {
  angle: number;
  vel: number;
  target: number;
  hovered: boolean;
}

/**
 * Exact `bta-draft-3` Proposal 04 · Hanging Frosted-Glass Staff ID Badges (`10:3853`):
 * - Translucent frosted white glass badges (`bg-white/[0.48] backdrop-blur-md border-white/90`)
 *   hanging on department-colored lanyards over 3 colored brand glow orbs on Cream `#FFF7DC`.
 * - Real damped pendulum physics on scroll-in, hover pull, and department filter re-hang!
 */
export function LanyardBadgeWall() {
  const [dept, setDept] = useState<(typeof DEPTS)[number]>('TOȚI');
  const [entered, setEntered] = useState(false);

  const wallRef = useRef<HTMLDivElement | null>(null);
  const swingRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const physicsRef = useRef<Record<string, BadgePhysics>>({});

  siteContent.team.forEach((m, idx) => {
    if (!physicsRef.current[m.id]) {
      physicsRef.current[m.id] = {
        angle: REST_ANGLES[idx % REST_ANGLES.length] * 2.2,
        vel: (idx % 2 === 0 ? 1 : -1) * 14,
        target: REST_ANGLES[idx % REST_ANGLES.length],
        hovered: false,
      };
    }
  });

  useEffect(() => {
    const wall = wallRef.current;
    if (!wall) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setEntered(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setEntered(true);
          siteContent.team.forEach((m, i) => {
            const p = physicsRef.current[m.id];
            if (p) p.vel += (i % 2 === 0 ? -1 : 1) * 26;
          });
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(wall);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      rafId = requestAnimationFrame(step);
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;

      siteContent.team.forEach((m, idx) => {
        const el = swingRefs.current[m.id];
        const p = physicsRef.current[m.id];
        if (!el || !p) return;

        const rest = REST_ANGLES[idx % REST_ANGLES.length];
        const goal = p.hovered ? p.target : rest;

        const stiffness = p.hovered ? 42 : 24;
        const damping = p.hovered ? 7.5 : 3.2;
        const acc = (goal - p.angle) * stiffness - p.vel * damping;
        p.vel += acc * dt;
        p.angle += p.vel * dt;

        el.style.transform = `rotate(${p.angle.toFixed(2)}deg)`;
      });
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleFilterChange = (nextDept: (typeof DEPTS)[number]) => {
    setDept(nextDept);
    siteContent.team.forEach((m, idx) => {
      const p = physicsRef.current[m.id];
      if (p) p.vel += (idx % 2 === 0 ? 1 : -1) * 18;
    });
  };

  const handleBadgePointerMove = (
    memberId: string,
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const p = physicsRef.current[memberId];
    if (p) {
      p.hovered = true;
      p.target = -nx * 10;
    }
  };

  const handleBadgePointerLeave = (memberId: string, idx: number) => {
    const p = physicsRef.current[memberId];
    if (p) {
      p.hovered = false;
      p.target = REST_ANGLES[idx % REST_ANGLES.length];
      p.vel += (p.angle > 0 ? -1 : 1) * 8;
    }
  };

  const visibleMembers =
    dept === 'TOȚI'
      ? siteContent.team
      : siteContent.team.filter((m) => m.department === dept);

  return (
    <div ref={wallRef}>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="font-mono text-xs font-medium text-navy">
            {'>_ echipa organizatoare · badge wall'}
          </p>
          <h2 className="font-display-bta mt-2 text-left text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.08] text-carbon">
            VOLUNTARII EDIȚIEI [2026]
          </h2>
        </div>

        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filtrează echipa după departament"
        >
          {DEPTS.map((d) => {
            const active = dept === d;
            return (
              <button
                key={d}
                type="button"
                onClick={() => handleFilterChange(d)}
                className={`rounded-full border px-4 py-2 font-mono text-xs transition-all duration-200 active:scale-95 ${
                  active
                    ? 'border-carbon bg-carbon text-lime shadow-md'
                    : 'border-carbon/25 bg-pureWhite/70 text-carbon hover:border-navy'
                }`}
              >
                {d}
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative mt-12 overflow-hidden rounded-[28px] border border-carbon/12 bg-cream/60 pb-14 pt-0">
        <div
          aria-hidden="true"
          className="relative z-20 flex h-5 w-full items-center justify-between border-b border-black/30 bg-gradient-to-b from-[#3d3d39] via-[#262623] to-[#121212] px-6 shadow-[0_6px_18px_rgba(0,0,0,0.28)]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#9a9a92]" />
          <span className="font-mono text-[8px] uppercase tracking-[0.22em] text-[#f3e6c4]/55">
            VIP ROMÂNIA · BTA STAFF PASS RAIL · 2026
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-[#9a9a92]" />
        </div>

        {/* 3 Colored Brand Glow Orbs behind the Frosted Glass Badges (`14:838–840`) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute left-[8%] top-[36%] h-[280px] w-[280px] rounded-full opacity-70"
            style={{
              background: 'radial-gradient(circle, rgba(198,244,50,0.75) 0%, rgba(198,244,50,0) 70%)',
              filter: 'blur(72px)',
            }}
          />
          <div
            className="absolute left-[42%] top-[44%] h-[260px] w-[260px] rounded-full opacity-65"
            style={{
              background: 'radial-gradient(circle, rgba(240,82,43,0.72) 0%, rgba(240,82,43,0) 70%)',
              filter: 'blur(74px)',
            }}
          />
          <div
            className="absolute right-[10%] top-[36%] h-[260px] w-[260px] rounded-full opacity-70"
            style={{
              background: 'radial-gradient(circle, rgba(94,231,255,0.72) 0%, rgba(94,231,255,0) 70%)',
              filter: 'blur(72px)',
            }}
          />
        </div>

        <div className="relative z-10 flex flex-wrap items-start justify-center gap-x-5 gap-y-4 px-4 sm:gap-x-7 sm:px-8">
          {visibleMembers.map((member, idx) => {
            const palette = DEPT_COLORS[member.department];
            const strapH = LANYARD_LENGTHS[idx % LANYARD_LENGTHS.length];

            return (
              <div
                key={member.id}
                style={{
                  transform: entered ? 'translate3d(0, 0, 0)' : 'translate3d(0, -115%, 0)',
                  opacity: entered ? 1 : 0,
                  transition: `transform 700ms var(--bta-spring-120-14) ${idx * 70}ms, opacity 420ms ease ${idx * 70}ms`,
                }}
                className="relative flex flex-col items-center will-change-transform"
              >
                <div
                  ref={(el) => {
                    swingRefs.current[member.id] = el;
                  }}
                  onPointerMove={(e) => handleBadgePointerMove(member.id, e)}
                  onPointerLeave={() => handleBadgePointerLeave(member.id, idx)}
                  style={{
                    transformOrigin: 'top center',
                    transform: `rotate(${REST_ANGLES[idx % REST_ANGLES.length]}deg)`,
                  }}
                  className="group relative flex w-[206px] cursor-grab flex-col items-center will-change-transform sm:w-[214px]"
                >
                  <div
                    aria-hidden="true"
                    style={{ height: `${strapH}px`, backgroundColor: palette.ribbon }}
                    className="w-[18px] shadow-[inset_-3px_0_6px_rgba(0,0,0,0.16)]"
                  />

                  <div
                    aria-hidden="true"
                    className="-mt-2 z-10 h-[20px] w-[34px] rounded-[6px] border border-black/20 bg-gradient-to-b from-[#b8b8b0] to-[#7d7d76] shadow-sm"
                  />

                  {/* Frosted White Glass Staff ID Badge (`10:3857`) */}
                  <article
                    style={{
                      backdropFilter: 'blur(14px) saturate(1.4)',
                      WebkitBackdropFilter: 'blur(14px) saturate(1.4)',
                    }}
                    className="-mt-2 relative flex h-[304px] w-full flex-col overflow-hidden rounded-[16px] border border-white/90 bg-white/[0.48] p-3.5 text-[#121212] shadow-[0_18px_32px_rgba(0,0,0,0.18)] transition-shadow duration-200 group-hover:shadow-[0_26px_44px_rgba(0,0,0,0.26)]"
                  >
                    <div className="flex justify-center">
                      <span
                        aria-hidden="true"
                        className="h-[7px] w-[46px] rounded-full bg-[#121212]/20"
                      />
                    </div>

                    <div className="mt-2.5 flex items-center justify-between">
                      <span className="font-mono text-[8px] font-bold tracking-[0.04em] text-[#121212]">
                        BTA · STAFF 2026
                      </span>
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: palette.dot }}
                        className="h-2.5 w-2.5 rounded-full border border-black/15"
                      />
                    </div>

                    <AsciiPortrait
                      seed={member.id}
                      color={palette.ascii}
                      photoSrc={member.photoSrc}
                      alt={member.name}
                      cols={34}
                      rows={18}
                      className="mt-2.5 h-[142px] w-full rounded-[10px] border border-black/15"
                    />

                    <div className="mt-2.5 flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-display-bta text-[19px] leading-[1.02] text-[#121212]">
                          {member.name}
                        </h3>
                        <p className="mt-0.5 truncate font-mono text-[8.5px] font-medium text-[#121212]/70">
                          {member.role}
                        </p>
                      </div>
                      <a
                        href={member.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`LinkedIn ${member.name}`}
                        className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#121212]/20 bg-white/70 text-[#121212] transition-colors hover:border-[#121212] hover:bg-[#121212] hover:text-lime"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>

                    <div
                      aria-hidden="true"
                      style={{ backgroundColor: palette.ribbon }}
                      className="absolute inset-x-0 bottom-0 h-[6px]"
                    />
                  </article>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
