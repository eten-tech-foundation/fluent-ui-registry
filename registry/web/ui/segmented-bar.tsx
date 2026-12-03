import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import {
  fillOf,
  type Stage,
  type StageOrStatus,
  stageOfAny,
  statusOfAny,
} from '@/registry/web/lib/workflow';
import { StageDot } from '@/registry/web/ui/stage-label';

export type { Stage, StageOrStatus };

export interface Segment {
  /** A stage, or a status to show the three advanced checks apart. */
  stage: StageOrStatus;
  value: number;
  /** The stage's name in the reader's language, shown in the legend. */
  label: string;
}

export interface SegmentedBarProps extends Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'children' | 'aria-label'
> {
  segments: Segment[];
  size?: 'sm' | 'md';
  /** What the bar shows, read to screen readers, like "56 pericopes: 12 complete, 3 drafting". */
  label: string;
}

/** How much of a body of work sits at each workflow stage. */
export const SegmentedBar = React.forwardRef<HTMLDivElement, SegmentedBarProps>(
  function SegmentedBar({ segments, size = 'md', label, className, ...props }, ref) {
    const total = segments.reduce((sum, segment) => sum + segment.value, 0);
    const visible = segments.filter(segment => segment.value > 0);

    return (
      <div
        aria-label={label}
        className={cn(
          'flex w-full gap-0.5 overflow-hidden rounded-full',
          size === 'sm' ? 'h-1.5' : 'h-2.5',
          total === 0 && 'bg-stage-not-started',
          className
        )}
        data-slot='segmented-bar'
        role='img'
        ref={ref}
        {...props}
      >
        {visible.map(segment => (
          <span
            key={segment.stage}
            className={cn('h-full first:rounded-s-full last:rounded-e-full', fillOf(segment.stage))}
            data-stage={stageOfAny(segment.stage)}
            data-status={statusOfAny(segment.stage)}
            style={{ flexGrow: segment.value, flexBasis: 0 }}
          />
        ))}
      </div>
    );
  }
);

/** The key under a SegmentedBar: a dot, the stage name, and its count. */
export const SegmentedBarLegend = React.forwardRef<
  HTMLUListElement,
  Omit<React.ComponentPropsWithoutRef<'ul'>, 'children'> & { segments: Segment[] }
>(function SegmentedBarLegend({ segments, className, ...props }, ref) {
  return (
    <ul
      className={cn('flex flex-wrap gap-x-4 gap-y-1.5 text-body-sm text-fg-secondary', className)}
      data-slot='segmented-bar-legend'
      ref={ref}
      {...props}
    >
      {segments.map(segment => (
        <li key={segment.stage} className='inline-flex items-center gap-1.5'>
          <StageDot stage={segment.stage} />
          {segment.label}
          <span className='text-meta text-fg-primary'>{segment.value}</span>
        </li>
      ))}
    </ul>
  );
});
