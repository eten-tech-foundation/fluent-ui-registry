'use client';

import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import {
  fillOf,
  fillOrder,
  type StageOrStatus,
  stageFill,
  stageOfAny,
  statusOfAny,
} from '@/registry/web/lib/workflow';

export interface StageColumn {
  id: string;
  /**
   * How many parts sit at each stage, like a chapter's passages. Stages left out count as none.
   * Count by status instead to show the three advanced checks apart.
   */
  counts: Partial<Record<StageOrStatus, number>>;
}

function totalOf(column: StageColumn): number {
  return fillOrder.reduce((sum, stage) => sum + (column.counts[stage] ?? 0), 0);
}

function tallest(columns: readonly StageColumn[]): number {
  return Math.max(1, ...columns.map(totalOf));
}

/** One column: as tall as its part count against the tallest, stacked by stage, done at the bottom. */
function Fill({ column, max }: { column: StageColumn; max: number }) {
  const total = totalOf(column);
  return (
    <span
      aria-hidden
      className='flex w-full flex-col justify-end gap-px overflow-hidden rounded-[2px]'
      style={{ height: `${Math.max(8, (total / max) * 100)}%` }}
    >
      {total === 0 ? (
        <span className={cn('grow', stageFill['not-started'])} />
      ) : (
        fillOrder
          .filter(stage => (column.counts[stage] ?? 0) > 0)
          .map(stage => (
            <span
              key={stage}
              className={fillOf(stage)}
              data-stage={stageOfAny(stage)}
              data-status={statusOfAny(stage)}
              style={{ flexGrow: column.counts[stage] }}
            />
          ))
      )}
    </span>
  );
}

export interface StageColumnsProps extends Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'children' | 'aria-label'
> {
  columns: readonly StageColumn[];
  /** What the columns show, read to screen readers, like "Mark, 16 chapters: 9 complete". */
  label: string;
  /** Height in pixels. */
  height?: number;
}

/** A body of work at a glance: a column per unit, like a chapter, stacked by stage. */
export const StageColumns = React.forwardRef<HTMLDivElement, StageColumnsProps>(
  function StageColumns({ columns, label, height = 40, className, style, ...props }, ref) {
    const max = tallest(columns);
    return (
      <div
        aria-label={label}
        className={cn('flex items-end gap-0.5', className)}
        data-slot='stage-columns'
        ref={ref}
        role='img'
        style={{ height, ...style }}
        {...props}
      >
        {columns.map(column => (
          <span key={column.id} className='flex h-full max-w-8 min-w-0 flex-1 items-end'>
            <Fill column={column} max={max} />
          </span>
        ))}
      </div>
    );
  }
);

export interface PickableColumn extends StageColumn {
  /** The column's name for screen readers, like "Mark 14, Community review". */
  label: string;
  /** Shown under the column, like the chapter number. */
  marker?: React.ReactNode;
}

export interface StageColumnPickerProps extends Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'children' | 'onChange'
> {
  columns: readonly PickableColumn[];
  /** The ids of the picked columns. */
  selected: ReadonlySet<string>;
  onSelectedChange: (selected: Set<string>) => void;
  /** Names the list, like "Chapters". */
  listLabel: string;
  /** Names the page buttons and the page, like "Earlier chapters" and "Chapters 51–100 of 150". */
  pageLabels: {
    previous: string;
    next: string;
    page: (first: number, last: number, total: number) => string;
  };
  /** Columns per page. Leave out to fit the width, paging only when the columns don't fit. */
  pageSize?: number;
}

/** A column's narrowest width plus its gap. With less room than this each, the picker pages. */
const COLUMN_PX = 22;

/** Pages with more columns than this show every fifth marker, so markers don't collide. */
const ALL_MARKERS = 30;

function span(from: number, to: number): number[] {
  const [low, high] = from < to ? [from, to] : [to, from];
  return Array.from({ length: high - low + 1 }, (_, i) => low + i);
}

/** How many columns fit across an element, measured as it resizes. */
function useFit(element: HTMLElement | null): number {
  const [fit, setFit] = React.useState(Infinity);
  React.useEffect(() => {
    if (!element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setFit(Math.max(1, Math.floor(entry.contentRect.width / COLUMN_PX)));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);
  return fit;
}

const pageButton =
  'inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-fg-primary outline-none transition-colors duration-release ease-standard hover:bg-surface-default focus-visible:ring-2 focus-visible:ring-tone-ink disabled:pointer-events-none disabled:opacity-(--opacity-disabled) [&_svg]:size-4 [&_svg]:rtl:-scale-x-100';

/**
 * Stage columns you pick from, as a multi-select listbox. Click picks one, Shift-click a range,
 * and Ctrl- or Cmd-click adds or drops one. Arrows move, Home and End jump, Space picks, Shift
 * with an arrow extends the range, and Ctrl+A or Cmd+A picks all. A long list pages in even
 * parts, and a range can run across pages.
 */
export const StageColumnPicker = React.forwardRef<HTMLDivElement, StageColumnPickerProps>(
  function StageColumnPicker(
    { columns, selected, onSelectedChange, listLabel, pageLabels, pageSize, className, ...props },
    ref
  ) {
    const [frame, setFrame] = React.useState<HTMLDivElement | null>(null);
    const fit = useFit(pageSize ? null : frame);
    const max = tallest(columns);
    const ids = columns.map(column => column.id);
    const firstPicked = ids.findIndex(id => selected.has(id));
    const anchor = React.useRef<number | undefined>(undefined);
    const options = React.useRef<(HTMLDivElement | null)[]>([]);
    const refocus = React.useRef(false);
    const [focus, setFocus] = React.useState(Math.max(0, firstPicked));
    const current = Math.max(0, Math.min(focus, columns.length - 1));

    const pages = Math.max(1, Math.ceil(columns.length / (pageSize ?? fit)));
    const size = Math.max(1, Math.ceil(columns.length / pages));
    const page = Math.floor(current / size);
    const first = page * size;
    const shown = columns.slice(first, first + size);
    const every = shown.length > ALL_MARKERS ? 5 : 1;

    React.useEffect(() => {
      if (!refocus.current) return;
      refocus.current = false;
      options.current[current]?.focus();
    }, [current]);

    function setRefs(element: HTMLDivElement | null) {
      setFrame(element);
      if (typeof ref === 'function') ref(element);
      else if (ref) ref.current = element;
    }

    function moveTo(index: number) {
      refocus.current = true;
      setFocus(index);
    }

    function choose(index: number, how: { range?: boolean; toggle?: boolean }) {
      const id = ids[index];
      if (id === undefined) return;
      const from = anchor.current ?? (firstPicked >= 0 ? firstPicked : undefined);
      if (how.range && from !== undefined) {
        onSelectedChange(new Set(span(from, index).map(i => ids[i] as string)));
        return;
      }
      anchor.current = index;
      if (how.toggle) {
        const next = new Set(selected);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        onSelectedChange(next);
        return;
      }
      onSelectedChange(selected.has(id) && selected.size === 1 ? new Set() : new Set([id]));
    }

    function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
      const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
      const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[event.key];
      let target: number | undefined;
      if (step !== undefined) target = Math.min(columns.length - 1, Math.max(0, current + step));
      else if (event.key === 'Home') target = 0;
      else if (event.key === 'End') target = columns.length - 1;

      if (target !== undefined) {
        event.preventDefault();
        moveTo(target);
        if (!event.shiftKey) anchor.current = undefined;
        else {
          anchor.current ??= current;
          choose(target, { range: true });
        }
        return;
      }
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        choose(current, { range: event.shiftKey, toggle: event.ctrlKey || event.metaKey });
        return;
      }
      if (event.key === 'a' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        onSelectedChange(new Set(ids));
      }
    }

    const pageName = pageLabels.page(first + 1, first + shown.length, columns.length);
    const pageId = React.useId();

    return (
      <div
        className={cn('flex flex-col gap-2', className)}
        data-slot='stage-column-picker'
        ref={setRefs}
        {...props}
      >
        {pages > 1 ? (
          <div className='flex items-center justify-between gap-3'>
            <span className='text-meta text-fg-secondary' id={pageId}>
              {pageName}
            </span>
            <div className='flex gap-1'>
              <button
                aria-label={pageLabels.previous}
                className={pageButton}
                disabled={page === 0}
                type='button'
                onClick={() => setFocus(first - size)}
              >
                <CaretLeftIcon />
              </button>
              <button
                aria-label={pageLabels.next}
                className={pageButton}
                disabled={page === pages - 1}
                type='button'
                onClick={() => setFocus(first + size)}
              >
                <CaretRightIcon />
              </button>
            </div>
          </div>
        ) : null}
        <div
          aria-describedby={pages > 1 ? pageId : undefined}
          aria-label={listLabel}
          aria-multiselectable
          aria-orientation='horizontal'
          className='flex items-end gap-1 p-1 sm:gap-1.5'
          role='listbox'
          onKeyDown={onKeyDown}
        >
          {shown.map((column, offset) => {
            const index = first + offset;
            const on = selected.has(column.id);
            const marked = every === 1 || index === 0 || (index + 1) % every === 0;
            return (
              <div
                key={column.id}
                ref={element => {
                  options.current[index] = element;
                }}
                aria-label={column.label}
                aria-selected={on}
                className='group flex max-w-10 min-w-0 flex-1 cursor-pointer flex-col items-center gap-1 rounded-control outline-none select-none focus-visible:ring-2 focus-visible:ring-tone-ink'
                data-state={on ? 'on' : 'off'}
                role='option'
                tabIndex={index === current ? 0 : -1}
                onClick={event => {
                  setFocus(index);
                  choose(index, {
                    range: event.shiftKey,
                    toggle: event.ctrlKey || event.metaKey,
                  });
                }}
              >
                <span className='flex h-12 w-full items-end rounded-[4px] p-0.5 transition-shadow duration-release group-hover:shadow-[0_0_0_1px_var(--sys-border-rim)] group-data-[state=on]:shadow-[0_0_0_2px_var(--sys-accent-primary)]'>
                  <Fill column={column} max={max} />
                </span>
                {column.marker != null ? (
                  <span
                    aria-hidden
                    className='h-4 text-meta whitespace-nowrap text-fg-secondary tabular-nums group-data-[state=on]:text-fg-primary'
                  >
                    {marked ? column.marker : null}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    );
  }
);
