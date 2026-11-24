import { SegmentedBar, SegmentedBarLegend } from '@/registry/web/ui/segmented-bar';

import {
  type Chapter,
  completeCount,
  passagesOf,
  percent,
  stageSegments,
  stageSummary,
} from './data';

/**
 * "Where the work is": how much is done, and every passage by stage. A book swaps the bar for its
 * chapter columns, which show the same stages chapter by chapter.
 */
export function WorkSummary({
  chapters,
  scope,
  meter,
  action,
  children,
}: {
  chapters: Chapter[];
  /** Follows "Where the work is" in the heading, like the book's name. */
  scope?: string;
  /** Replaces the stage bar. */
  meter?: React.ReactNode;
  /** Sits at the end of the headline, like a view switch. */
  action?: React.ReactNode;
  /** Comes after the legend. */
  children?: React.ReactNode;
}) {
  const segments = stageSegments(chapters);
  const total = passagesOf(chapters).length;
  const complete = completeCount(chapters);
  return (
    <section className='flex flex-col gap-3'>
      <h2 className='flex'>
        <span className='text-overline text-fg-secondary'>
          Where the work is{scope ? ` · ${scope}` : ''}
        </span>
      </h2>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <p className='flex items-baseline gap-2'>
          <span className='text-metric'>{percent(complete, total)}%</span>
          <span className='text-body-sm text-fg-secondary'>
            complete · {complete} of {total} passages
          </span>
        </p>
        {action}
      </div>
      {meter ?? <SegmentedBar label={stageSummary(segments)} segments={segments} />}
      <SegmentedBarLegend segments={segments} />
      {children}
    </section>
  );
}
