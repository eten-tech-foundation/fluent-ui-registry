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
  /** A stage, or the status it stands for. */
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

export interface CountBarProps extends Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'children' | 'aria-label'
> {
  /** How many are done, like verses drafted. */
  value: number;
  /** How many there are in all. */
  total: number;
  size?: 'sm' | 'md';
  /** What the bar shows, read to screen readers, like "312 of 678 verses drafted". */
  label: string;
}

/**
 * A count as a bar: the share done in the text color, the rest at 32%. For a count, like verses
 * drafted, where stage colors would say something else.
 */
export const CountBar = React.forwardRef<HTMLDivElement, CountBarProps>(function CountBar(
  { value, total, size = 'md', label, className, ...props },
  ref
) {
  const share = total > 0 ? Math.min(1, Math.max(0, value / total)) : 0;
  return (
    <div
      aria-label={label}
      className={cn(
        'flex w-full overflow-hidden rounded-full bg-fg-primary/32',
        size === 'sm' ? 'h-1.5' : 'h-2.5',
        className
      )}
      data-slot='count-bar'
      ref={ref}
      role='img'
      {...props}
    >
      <span className='h-full rounded-full bg-fg-primary' style={{ width: `${share * 100}%` }} />
    </div>
  );
});

/**
 * The key under a SegmentedBar: a dot, the stage name, and its count. Stages with none are muted,
 * so the stages with work lead.
 */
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
        <li
          key={segment.stage}
          className={cn('inline-flex items-center gap-1.5', segment.value === 0 && 'opacity-40')}
          data-empty={segment.value === 0 || undefined}
        >
          <StageDot stage={segment.stage} />
          {segment.label}
          <span className='text-meta text-fg-primary'>{segment.value}</span>
        </li>
      ))}
    </ul>
  );
});
