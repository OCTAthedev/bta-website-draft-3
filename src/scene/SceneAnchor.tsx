'use client';

import { useEffect, useRef } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SceneAnchorId, useSceneStore } from '@/store/useSceneStore';

interface SceneAnchorProps {
  id: SceneAnchorId;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Zero-thrash DOM-to-WebGL anchor:
 * Measures document-space coordinates strictly on mount, ResizeObserver,
 * font load, and ScrollTrigger refresh — NEVER inside the per-frame rAF loop.
 */
export function SceneAnchor({ id, className = '', children }: SceneAnchorProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const scrollY = window.scrollY || useSceneStore.getState().scrollY;
      useSceneStore.getState().setAnchor(id, {
        active: rect.width > 0 && rect.height > 0,
        docTop: rect.top + scrollY,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(document.documentElement);
    window.addEventListener('resize', measure, { passive: true });
    ScrollTrigger.addEventListener('refresh', measure);
    if (document.fonts) {
      document.fonts.ready.then(measure).catch(() => {});
    }
    const postLayoutTimer = window.setTimeout(measure, 240);

    return () => {
      window.clearTimeout(postLayoutTimer);
      ro.disconnect();
      window.removeEventListener('resize', measure);
      ScrollTrigger.removeEventListener('refresh', measure);
      useSceneStore.getState().clearAnchor(id);
    };
  }, [id]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
