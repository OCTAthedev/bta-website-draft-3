'use client';

import { useEffect, useRef, useState } from 'react';
import { useSceneStore } from '@/store/useSceneStore';

type CursorMode = 'default' | 'pointer' | 'drag' | 'view';

/**
 * Figma Specs 04 & 07 — Morphing Spring Custom Cursor:
 * - Only mounts on desktop fine-pointer devices when `prefers-reduced-motion: no-preference`.
 * - Smooth spring-physics follow (`stiffness: 220, damping: 24`) with elastic squash/stretch on drag.
 * - Morphs cleanly on `[data-cursor="drag"]` (Hero 3D sphere -> 92px circular Cream pill "drag")
 *   and `[data-cursor="view"]` (Cards -> tilted Lime pill with `[data-cursor-label]`).
 */
export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const [label, setLabel] = useState('');
  const [pressed, setPressed] = useState(false);
  const [visible, setVisible] = useState(false);

  const cursorRef = useRef<HTMLDivElement | null>(null);
  const orbDragging = useSceneStore((s) => s.orbDragging);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;
    setEnabled(true);

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.5;
    let x = targetX;
    let y = targetY;
    let vx = 0;
    let vy = 0;
    let rafId = 0;
    let lastTime = performance.now();

    const stiffness = 240;
    const damping = 26;

    const resolveTarget = (el: EventTarget | null) => {
      if (!(el instanceof Element)) {
        setMode('default');
        setLabel('');
        return;
      }
      const custom = el.closest<HTMLElement>('[data-cursor]');
      if (custom) {
        const m = custom.dataset.cursor as CursorMode | undefined;
        if (m === 'drag' || m === 'view' || m === 'pointer') {
          setMode(m);
          setLabel(custom.dataset.cursorLabel || (m === 'drag' ? 'drag' : 'Vezi ↗'));
          return;
        }
      }
      const interactive = el.closest('a, button, summary, [role="tab"], [role="button"], input, textarea');
      if (interactive) {
        setMode('pointer');
        setLabel('');
        return;
      }
      setMode('default');
      setLabel('');
    };

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);
      resolveTarget(e.target);
    };

    const onPointerDown = () => setPressed(true);
    const onPointerUp = () => setPressed(false);
    const onLeaveDoc = () => setVisible(false);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onLeaveDoc);

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const ax = (targetX - x) * stiffness - vx * damping;
      const ay = (targetY - y) * stiffness - vy * damping;
      vx += ax * dt;
      vy += ay * dt;
      x += vx * dt;
      y += vy * dt;

      const node = cursorRef.current;
      if (node) {
        node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onLeaveDoc);
    };
  }, []);

  if (!enabled) return null;

  const isDrag = mode === 'drag' || orbDragging;
  const isView = mode === 'view' && !isDrag;
  const isPtr = mode === 'pointer' && !isDrag && !isView;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[95] will-change-transform"
      style={{ opacity: visible ? 1 : 0, transition: 'opacity 0.25s ease' }}
    >
      <div
        className={`flex -translate-x-1/2 -translate-y-1/2 items-center justify-center whitespace-nowrap font-mono will-change-transform ${
          isDrag
            ? 'h-[88px] w-[88px] rounded-full bg-cream text-carbon shadow-[0_18px_46px_rgba(0,0,0,0.45)]'
            : isView
              ? '-rotate-6 rounded-full bg-lime px-4 py-2.5 text-xs font-medium text-carbon shadow-[0_16px_42px_rgba(198,254,51,0.34)]'
              : isPtr
                ? 'h-9 w-9 rounded-full border border-lime/80 bg-lime/15 backdrop-blur-[2px]'
                : 'h-3 w-3 rounded-full bg-lime/90 shadow-[0_0_12px_rgba(198,254,51,0.5)]'
        }`}
        style={{
          transition:
            'width 0.36s var(--bta-ease-pop), height 0.36s var(--bta-ease-pop), padding 0.32s var(--bta-ease-out-expo), background-color 0.24s ease, border-radius 0.3s ease, transform 0.34s var(--bta-ease-pop)',
          transform: `translate(-50%, -50%) ${
            isDrag && (pressed || orbDragging)
              ? 'scaleX(0.84) scaleY(1.12)'
              : pressed
                ? 'scale(0.88)'
                : isView
                  ? 'rotate(-6deg) scale(1)'
                  : 'scale(1)'
          }`,
        }}
      >
        {isDrag && (
          <span className="text-[12px] font-medium tracking-wide">
            {orbDragging ? 'rotire' : label || 'drag'}
          </span>
        )}
        {isView && <span className="text-[12px] tracking-tight">{label}</span>}
      </div>
    </div>
  );
}
