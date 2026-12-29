'use client';

interface StackedSheetTransitionProps {
  underBg: string;
  backSheetColor: string;
  midSheetColor: string;
  frontSheetColor: string;
}

/**
 * `bta-draft-3` Proposal 03 · Mentori Note 02 — Stacked-Sheet Transition:
 * Peeking layered rounded top sheet edges (`Sheet back`, `Sheet middle`) hinting at the next sheet
 * sliding over the previous dark/light section cleanly.
 */
export function StackedSheetTransition({
  underBg,
  backSheetColor,
  midSheetColor,
  frontSheetColor,
}: StackedSheetTransitionProps) {
  return (
    <div
      aria-hidden="true"
      style={{ backgroundColor: underBg }}
      className="relative z-20 pt-8 sm:pt-12"
    >
      {/* Back peeking sheet */}
      <div
        style={{ backgroundColor: backSheetColor }}
        className="mx-auto h-5 w-[88%] rounded-t-[24px] opacity-85 sm:h-6 sm:w-[86%] sm:rounded-t-[28px]"
      />
      {/* Middle peeking sheet */}
      <div
        style={{ backgroundColor: midSheetColor }}
        className="-mt-2 mx-auto h-5 w-[94%] rounded-t-[24px] opacity-95 shadow-[0_-10px_28px_rgba(0,0,0,0.16)] sm:h-6 sm:w-[93%] sm:rounded-t-[28px]"
      />
      {/* Front full-width rounded sheet lip */}
      <div
        style={{ backgroundColor: frontSheetColor }}
        className="-mt-2 h-8 w-full rounded-t-[28px] shadow-[0_-14px_34px_rgba(0,0,0,0.22)] sm:h-10 sm:rounded-t-[36px]"
      />
    </div>
  );
}
