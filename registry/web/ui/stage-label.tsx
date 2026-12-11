import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import {
  fillOf,
  phaseOf,
  ringFills,
  type StageOrStatus,
  stageOfAny,
  statusOfAny,
  statusOfStage,
} from '@/registry/web/lib/workflow';
import { StageRing } from '@/registry/web/ui/stage-ring';

export interface StageDotProps extends Omit<React.ComponentPropsWithoutRef<'span'>, 'children'> {
  /** A stage, or the status it stands for. */
  stage: StageOrStatus;
}

/** A stage's color as a small dot, for the key under a segmented bar. Decorative. */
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
  /** A stage, or the status it stands for. */
  stage: StageOrStatus;
  /** The name to show, in the reader's language, like "Peer check" or "Linguist check". */
  children: React.ReactNode;
}

/**
 * A stage ring and a name, for a chapter's status in a table, list, or heading. The ring shows how
 * far through the work the stage is, in its phase's color; the name says which stage.
 */
export const StageLabel = React.forwardRef<HTMLSpanElement, StageLabelProps>(function StageLabel(
  { stage, className, children, ...props },
  ref
) {
  const status = statusOfAny(stage) ?? statusOfStage(stageOfAny(stage));
  const phase = phaseOf(stage);
  return (
    <span
      className={cn('inline-flex items-center gap-1.5 text-body-sm whitespace-nowrap', className)}
      data-phase={phase}
      data-slot='stage-label'
      data-stage={stageOfAny(stage)}
      data-status={statusOfAny(stage)}
      ref={ref}
      {...props}
    >
      <StageRing
        className={phase === 'not-started' ? 'text-phase' : 'text-phase-progress'}
        fills={ringFills({ status })}
        kind='stage'
        size='xs'
      />
      {children}
    </span>
  );
});
