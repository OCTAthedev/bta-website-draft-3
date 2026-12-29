'use client';

import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { siteContent } from '@/data/content';

const CMD_1 = 'whoami';
const CMD_2 = 'mail --to';
const CMD_3 = 'ls ./socials';

/**
 * Exact `bta-draft-3` Contact Frosted Dark-Green Glass Terminal (`10:4314`, Note 03):
 * `bg-[#0d140d]/60 border-lime/35 shadow-[0_0_60px_rgba(198,244,50,0.18)] backdrop-blur-md`
 */
export function LiveTerminal() {
  const email = siteContent.contact.generalEmail;

  const [stage, setStage] = useState(0);
  const [cmd1Len, setCmd1Len] = useState(0);
  const [cmd2Len, setCmd2Len] = useState(0);
  const [cmd3Len, setCmd3Len] = useState(0);
  const [copiedNotice, setCopiedNotice] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setCmd1Len(CMD_1.length);
      setCmd2Len(CMD_2.length);
      setCmd3Len(CMD_3.length);
      setStage(6);
      return;
    }

    const timers: number[] = [];
    const schedule = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };

    let t = 220;
    for (let i = 1; i <= CMD_1.length; i++) {
      schedule(() => setCmd1Len(i), t);
      t += 30;
    }
    schedule(() => setStage(1), t + 120);
    t += 520;

    schedule(() => setStage(2), t);
    for (let i = 1; i <= CMD_2.length; i++) {
      schedule(() => setCmd2Len(i), t + i * 30);
    }
    t += CMD_2.length * 30 + 120;
    schedule(() => setStage(3), t);
    t += 400;

    schedule(() => setStage(4), t);
    for (let i = 1; i <= CMD_3.length; i++) {
      schedule(() => setCmd3Len(i), t + i * 30);
    }
    t += CMD_3.length * 30 + 120;
    schedule(() => setStage(5), t);
    schedule(() => setStage(6), t + 260);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard?.writeText(email);
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <div
      style={{
        backdropFilter: 'blur(16px) saturate(1.4)',
        WebkitBackdropFilter: 'blur(16px) saturate(1.4)',
      }}
      className="w-full overflow-hidden rounded-[20px] border border-lime/35 bg-[#0d140d]/60 text-left font-mono shadow-[0_0_60px_rgba(198,244,50,0.18)]"
    >
      <div className="flex items-center justify-between border-b border-lime/20 bg-black/35 px-4 py-3">
        <div className="flex items-center gap-2" aria-hidden="true">
          <span className="h-3 w-3 rounded-full bg-[#ff5f56]" />
          <span className="h-3 w-3 rounded-full bg-[#ffbd2e]" />
          <span className="h-3 w-3 rounded-full bg-[#27c93f]" />
        </div>
        <span className="text-[11px] font-medium text-[#f3e6c4]/70">
          bta@contact: ~
        </span>
        <span className="text-[10px] text-lime/70">zsh</span>
      </div>

      <div className="min-h-[296px] space-y-4 p-5 text-xs leading-relaxed sm:p-6 sm:text-[13px]">
        <div>
          <p className="text-[#f3e6c4]">
            <span className="mr-2 font-bold text-lime">$</span>
            <span>{CMD_1.slice(0, cmd1Len)}</span>
            {stage === 0 && (
              <span className="bta-caret-blink ml-0.5 inline-block h-[1em] w-[0.55em] translate-y-[2px] bg-lime" />
            )}
          </p>
          {stage >= 1 && (
            <p className="mt-1 pl-4 text-[#f3e6c4]/80">
              student · mentor · partener
            </p>
          )}
        </div>

        {stage >= 2 && (
          <div>
            <p className="text-[#f3e6c4]">
              <span className="mr-2 font-bold text-lime">$</span>
              <span>{CMD_2.slice(0, cmd2Len)}</span>
              {stage === 2 && (
                <span className="bta-caret-blink ml-0.5 inline-block h-[1em] w-[0.55em] translate-y-[2px] bg-lime" />
              )}
            </p>
            {stage >= 3 && (
              <div className="mt-1.5 pl-4">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="group inline-flex items-center gap-2 rounded-md border border-lime/35 bg-lime/10 px-3 py-1.5 text-lime transition-all duration-150 hover:bg-lime hover:text-[#121212] active:scale-[0.97]"
                >
                  <span>{email}</span>
                  {copiedNotice ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
                  )}
                </button>
                <div aria-live="polite" className="min-h-[18px] pt-1">
                  {copiedNotice && (
                    <p className="text-[11px] font-semibold text-[#efffc2]">
                      ✓ copiat în clipboard
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {stage >= 4 && (
          <div>
            <p className="text-[#f3e6c4]">
              <span className="mr-2 font-bold text-lime">$</span>
              <span>{CMD_3.slice(0, cmd3Len)}</span>
              {stage === 4 && (
                <span className="bta-caret-blink ml-0.5 inline-block h-[1em] w-[0.55em] translate-y-[2px] bg-lime" />
              )}
            </p>
            {stage >= 5 && (
              <div className="mt-1.5 flex flex-wrap gap-4 pl-4">
                <a
                  href="https://www.tiktok.com/@btacademy.ro"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#5ee7ff] underline-offset-4 transition-colors hover:text-lime hover:underline"
                >
                  tiktok/
                </a>
                <a
                  href="https://www.instagram.com/btacademy.ro"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#5ee7ff] underline-offset-4 transition-colors hover:text-lime hover:underline"
                >
                  instagram/
                </a>
                <a
                  href="https://www.linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#5ee7ff] underline-offset-4 transition-colors hover:text-lime hover:underline"
                >
                  linkedin/
                </a>
              </div>
            )}
          </div>
        )}

        {stage >= 6 && (
          <p className="pt-1 text-[#f3e6c4]">
            <span className="mr-2 font-bold text-lime">$</span>
            <span
              aria-hidden="true"
              className="bta-caret-blink inline-block h-[1.05em] w-[0.6em] translate-y-[2px] bg-lime"
            />
          </p>
        )}
      </div>
    </div>
  );
}
