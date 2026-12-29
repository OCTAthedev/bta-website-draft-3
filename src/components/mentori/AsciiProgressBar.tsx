'use client';

import { useEffect, useRef, useState } from 'react';

interface AsciiProgressBarProps {
  percent: number;
  highlighted?: boolean;
}

const TOTAL_BLOCKS = 10;

/**
 * `bta-draft-3` Proposal 03 · Mentori Note 06:
 * Animated ASCII progress bar (`[███████░░░] 70%`) filling one `█` block every `40ms`
 * on viewport entry; static filled state under `prefers-reduced-motion: reduce`.
 */
export function AsciiProgressBar({ percent, highlighted = false }: AsciiProgressBarProps) {
  const targetFilled = Math.max(1, Math.min(TOTAL_BLOCKS, Math.round((percent / 100) * TOTAL_BLOCKS)));
  const [filled, setFilled] = useState(0);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setFilled(targetFilled);
      return;
    }

    let timerId = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          io.disconnect();
          let count = 0;
          timerId = window.setInterval(() => {
            count += 1;
            setFilled(count);
            if (count >= targetFilled) {
              window.clearInterval(timerId);
            }
          }, 40);
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);

    return () => {
      io.disconnect();
      window.clearInterval(timerId);
    };
  }, [targetFilled]);

  const bar = `${'█'.repeat(filled)}${'░'.repeat(TOTAL_BLOCKS - filled)}`;

  return (
    <div
      ref={ref}
      className={`font-mono text-xs font-bold tracking-wider ${
        highlighted ? 'text-[#121212]' : 'text-lime'
      }`}
    >
      {`[${bar}] ${Math.round((filled / TOTAL_BLOCKS) * 100)}%`}
    </div>
  );
}
