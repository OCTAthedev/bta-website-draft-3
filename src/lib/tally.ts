import { siteContent } from '@/data/content';

declare global {
  interface Window {
    Tally?: {
      openPopup: (
        formId: string,
        options?: {
          layout?: 'default' | 'modal';
          width?: number;
          overlay?: boolean;
          hideTitle?: boolean;
          autoClose?: number;
          emoji?: { text: string; animation: string };
        }
      ) => void;
      loadEmbeds: () => void;
    };
  }
}

let tallyScriptPromise: Promise<void> | null = null;

export function ensureTallyScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.Tally) return Promise.resolve();
  if (tallyScriptPromise) return tallyScriptPromise;

  tallyScriptPromise = new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://tally.so/widgets/embed.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      window.setTimeout(resolve, 1200);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://tally.so/widgets/embed.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => resolve();
    document.body.appendChild(script);
  });

  return tallyScriptPromise;
}

/**
 * Dual-mode Tally trigger:
 * - If `siteContent.tally.formId` is populated, opens Tally's native popup modal immediately.
 * - While in placeholder mode (`formId === ""`), navigates smoothly to `/inscriere`.
 */
export async function triggerTallyRegistration(
  navigateToInscriere: () => void
): Promise<void> {
  const formId = siteContent.tally.formId.trim();
  if (!formId) {
    navigateToInscriere();
    return;
  }

  await ensureTallyScript();
  if (window.Tally?.openPopup) {
    window.Tally.openPopup(formId, {
      layout: 'modal',
      width: siteContent.tally.popupWidth,
      overlay: true,
      hideTitle: false,
      emoji: { text: '🚀', animation: 'wave' },
    });
  } else {
    navigateToInscriere();
  }
}
