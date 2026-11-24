'use client';

import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

export interface PassagePagerProps extends React.ComponentPropsWithoutRef<'nav'> {
  /** This passage's place in the book, from 1. */
  position: number;
  total: number;
  /** The previous passage's reference, like "14:17–21". Leave out on the first. */
  previous?: string;
  /** The next passage's reference. Leave out on the last. */
  next?: string;
  onPrevious?: () => void;
  onNext?: () => void;
  /** The previous button's name, like "Previous: Jesus Foretells His Betrayal". */
  previousLabel: string;
  nextLabel: string;
  /** Read in place of "6 / 11", like "Passage 6 of 11". */
  positionLabel: string;
}

const step =
  'inline-flex h-8 cursor-pointer items-center gap-1 rounded-control px-2 text-meta tabular-nums text-fg-primary outline-none transition-colors duration-release ease-standard hover:bg-surface-default focus-visible:ring-2 focus-visible:ring-tone-ink disabled:pointer-events-none disabled:opacity-(--opacity-disabled) [&_svg]:size-3.5';

/** Moves to the passage before or after this one, and says where this one sits. */
export const PassagePager = React.forwardRef<HTMLElement, PassagePagerProps>(function PassagePager(
  {
    position,
    total,
    previous,
    next,
    onPrevious,
    onNext,
    previousLabel,
    nextLabel,
    positionLabel,
    className,
    ...props
  },
  ref
) {
  return (
    <nav
      className={cn('flex items-center gap-1', className)}
      data-slot='passage-pager'
      ref={ref}
      {...props}
    >
      <button
        aria-label={previousLabel}
        className={step}
        disabled={previous == null || !onPrevious}
        onClick={onPrevious}
        type='button'
      >
        <CaretLeftIcon className='rtl:-scale-x-100' />
        <bdi dir='ltr'>{previous}</bdi>
      </button>
      <span className='px-1 text-meta text-fg-secondary tabular-nums'>
        <span aria-hidden>
          {position} / {total}
        </span>
        <span className='sr-only'>{positionLabel}</span>
      </span>
      <button
        aria-label={nextLabel}
        className={step}
        disabled={next == null || !onNext}
        onClick={onNext}
        type='button'
      >
        <bdi dir='ltr'>{next}</bdi>
        <CaretRightIcon className='rtl:-scale-x-100' />
      </button>
    </nav>
  );
});
