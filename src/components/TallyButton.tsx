'use client';

import { ArrowRight } from 'lucide-react';
import { triggerTallyRegistration } from '@/lib/tally';
import { useRouteTransition } from '@/components/motion/RouteTransitionProvider';

interface TallyButtonProps {
  label?: string;
  variant?: 'limeSolid' | 'carbonSolid' | 'outlineLight' | 'outlineDark';
  className?: string;
  onBeforeOpen?: () => void;
}

/**
 * Dual-mode Tally registration button styled with Ovra's crisp arrow micro-interaction:
 * Opens Tally popup modal if `siteContent.tally.formId` is set, otherwise routes cleanly to `/inscriere`.
 */
export function TallyButton({
  label = 'Înscrie-te',
  variant = 'limeSolid',
  className = '',
  onBeforeOpen,
}: TallyButtonProps) {
  const { navigate } = useRouteTransition();

  const variantClasses: Record<typeof variant, string> = {
    limeSolid:
      'border-lime bg-lime text-carbon hover:border-cream hover:bg-cream hover:text-carbon',
    carbonSolid:
      'border-carbon bg-carbon text-lime hover:border-navy hover:bg-navy hover:text-cream',
    outlineLight:
      'border-cream/75 bg-transparent text-cream hover:border-lime hover:bg-lime hover:text-carbon',
    outlineDark:
      'border-carbon bg-transparent text-carbon hover:bg-carbon hover:text-cream',
  };

  return (
    <button
      type="button"
      onClick={() => {
        onBeforeOpen?.();
        void triggerTallyRegistration(() => navigate('/inscriere'));
      }}
      className={`bta-btn-ovra rounded-lg px-5 py-3 font-mono text-xs font-medium uppercase tracking-wider sm:px-6 sm:py-3.5 sm:text-sm ${variantClasses[variant]} ${className}`}
    >
      <span>{label}</span>
      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
    </button>
  );
}
