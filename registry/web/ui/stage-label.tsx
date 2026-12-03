import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { fillOf, type StageOrStatus, stageOfAny, statusOfAny } from '@/registry/web/lib/workflow';

export interface StageDotProps extends Omit<React.ComponentPropsWithoutRef<'span'>, 'children'> {
  /** A stage, or a status to show the three advanced checks apart. */
  stage: StageOrStatus;
}

/** A stage's color as a small dot. Decorative: put the stage's name beside it. */
export const StageDot = React.forwardRef<HTMLSpanElement, StageDotProps>(function StageDot(
  { stage, className, ...props },
  ref
) {
  return (
    <span
      aria-hidden
      className={cn('inline-block size-2 shrink-0 rounded-full', fillOf(stage), className)}
      data-slot='stage-dot'
      data-stage={stageOfAny(stage)}
      data-status={statusOfAny(stage)}
      ref={ref}
      {...props}
    />
  );
});

export interface StageLabelProps extends React.ComponentPropsWithoutRef<'span'> {
  /** A stage, or a status to show the three advanced checks apart. */
  stage: StageOrStatus;
  /** The name to show, in the reader's language, like "Peer check" or "Linguist check". */
  children: React.ReactNode;
}

/** A stage dot and a name, for a chapter's status in a table, list, or heading. */
export const StageLabel = React.forwardRef<HTMLSpanElement, StageLabelProps>(function StageLabel(
  { stage, className, children, ...props },
  ref
) {
  return (
    <span
      className={cn('inline-flex items-center gap-1.5 text-body-sm whitespace-nowrap', className)}
      data-slot='stage-label'
      data-stage={stageOfAny(stage)}
      data-status={statusOfAny(stage)}
      ref={ref}
      {...props}
    >
      <StageDot stage={stage} />
      {children}
    </span>
  );
});
