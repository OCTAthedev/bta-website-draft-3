'use client';

import { useEffect, useState } from 'react';

const GLYPHS = '#Ț%R1@&*/+=?01_>§';

interface ScrambleWordProps {
  word: string;
  className?: string;
}

/**
 * `bta-draft-3` Proposal 02 · Despre Note 02:
 * Decodes `word` left-to-right from random ASCII glyphs (6–10 ticks/letter at 40ms, 60ms stagger),
 * swapping each letter from mono to condensed display font as it resolves, with a blinking solid
 * Lime block caret until finished. Renders static immediately under `prefers-reduced-motion`.
 */
export function ScrambleWord({ word, className = '' }: ScrambleWordProps) {
  const chars = Array.from(word);
  const [resolvedCount, setResolvedCount] = useState(chars.length);
  const [scrambleChars, setScrambleChars] = useState<string[]>(chars);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setResolvedCount(chars.length);
      setScrambleChars(chars);
      setRunning(false);
      return;
    }

    setResolvedCount(0);
    setRunning(true);

    const startTime = performance.now();
    const intervalId = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      // Each character starts settling after i*60ms and takes ~300ms (7–8 ticks at 40ms)
      let locked = 0;
      const next = chars.map((ch, i) => {
        const settleAt = 280 + i * 60;
        if (elapsed >= settleAt) {
          locked = Math.max(locked, i + 1);
          return ch;
        }
        return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      });

      setScrambleChars(next);
      setResolvedCount(locked);

      if (locked >= chars.length) {
        window.clearInterval(intervalId);
        setRunning(false);
      }
    }, 40);

    return () => window.clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word]);

  return (
    <span className={`inline-flex items-baseline ${className}`} aria-label={word}>
      <span aria-hidden="true" className="inline-flex">
        {chars.map((target, idx) => {
          const isLocked = idx < resolvedCount;
          return (
            <span
              key={idx}
              className={
                isLocked
                  ? 'font-display-bta'
                  : 'font-mono text-[0.82em] tracking-tight opacity-85'
              }
            >
              {isLocked ? target : scrambleChars[idx] ?? '#'}
            </span>
          );
        })}
      </span>
      {running && (
        <span
          aria-hidden="true"
          className="bta-caret-blink ml-1.5 inline-block h-[0.76em] w-[0.34em] translate-y-[0.04em] bg-lime"
        />
      )}
    </span>
  );
}
