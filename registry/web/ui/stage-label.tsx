import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { type Stage, stageFill } from '@/registry/web/lib/workflow';

export interface StageDotProps extends Omit<React.ComponentPropsWithoutRef<'span'>, 'children'> {
  stage: Stage;
}

/** A stage's color as a small dot. Decorative: put the stage's name beside it. */
export const StageDot = React.forwardRef<HTMLSpanElement, StageDotProps>(function StageDot(
  { stage, className, ...props },
  ref
) {
  return (
    <span
      aria-hidden
      className={cn('inline-block size-2 shrink-0 rounded-full', stageFill[stage], className)}
      data-slot='stage-dot'
      data-stage={stage}
      ref={ref}
      {...props}
    />
  );
});

export interface StageLabelProps extends React.ComponentPropsWithoutRef<'span'> {
  stage: Stage;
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
      data-stage={stage}
      ref={ref}
      {...props}
    >
      <StageDot stage={stage} />
      {children}
    </span>
  );
});
