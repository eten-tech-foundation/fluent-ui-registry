import { cn } from '@/registry/web/lib/cn';
import type { Stage } from '@/registry/web/ui/segmented-bar';
import { stageLabels } from './data';

const dot: Record<Stage, string> = {
  'not-started': 'bg-stage-not-started',
  drafting: 'bg-stage-drafting',
  peer: 'bg-stage-peer',
  community: 'bg-stage-community',
  advanced: 'bg-stage-advanced',
  complete: 'bg-stage-complete',
};

/** A stage dot and its name. The kit has no stage label yet; this is the example's own. */
export function StageLabel({ stage, className }: { stage: Stage; className?: string }) {
  return (
    <span
      className={cn('inline-flex items-center gap-1.5 text-body-sm whitespace-nowrap', className)}
    >
      <span aria-hidden className={cn('size-2 shrink-0 rounded-full', dot[stage])} />
      {stageLabels[stage]}
    </span>
  );
}
