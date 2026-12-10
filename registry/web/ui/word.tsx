'use client';

import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

const variants = {
  plain: 'text-fg-secondary',
  note: 'border-2 border-accent-primary text-fg-primary',
  phrase: 'border-2 border-accent-primary bg-accent-primary text-fg-on-accent',
  verse: 'text-surface-inverse-muted',
  read: 'text-fg-primary',
  current: 'bg-accent-primary text-fg-on-accent',
  ahead: 'bg-surface-highlight text-fg-primary',
  marked: 'bg-surface-sunken text-fg-primary',
  // The outline sits outside the box, so the line doesn't re-wrap when a range locks.
  recording: '-m-0.5 border-2 border-accent-comment text-fg-primary',
} as const;

export type WordVariant = keyof typeof variants;

interface WordOwnProps {
  /**
   * Reading: `plain`, a phrase with a translation note at rest (`note`), or the phrase in focus
   * (`phrase`). Review: a verse number (`verse`), already played (`read`), the range or the word
   * playing now (`current`), the rest of the range while it plays (`ahead`), inside a saved comment
   * (`marked`), or the range locked while a comment records (`recording`).
   */
  variant?: WordVariant;
  /** `reading` for the player, `lead` for Review's source-text pane. */
  size?: 'reading' | 'lead';
  /** Squares the side that touches the word before it in a phrase. */
  joinStart?: boolean;
  /** The same, for the word after it. */
  joinEnd?: boolean;
  /** A note that can't open here: the outline goes inactive. */
  dimmed?: boolean;
}

export type WordProps = WordOwnProps &
  (
    | (React.ComponentPropsWithoutRef<'span'> & { onClick?: undefined })
    | React.ComponentPropsWithoutRef<'button'>
  );

/**
 * One token of the script, laid inline in its text, as in Fluent Mobile's player and Range Review.
 * Give it `onClick` and it becomes a button, like a phrase that opens its note.
 */
export const Word = React.forwardRef<HTMLElement, WordProps>(function Word(
  {
    variant: requested = 'plain',
    size = 'reading',
    joinStart = false,
    joinEnd = false,
    dimmed = false,
    className,
    ...props
  },
  ref
) {
  const variant = dimmed && requested === 'phrase' ? 'note' : requested;
  const bordered = variant === 'note' || variant === 'phrase';
  const classes = cn(
    'inline-block rounded-[var(--radius-scale-xs)] px-1 transition-colors duration-release ease-standard',
    size === 'lead' ? 'text-lead' : 'text-reading',
    variants[variant],
    variant === 'note' && dimmed && 'border-fg-inactive',
    joinStart && 'rounded-s-none',
    joinEnd && 'rounded-e-none',
    bordered && joinStart && 'border-s-0 ps-1.5',
    bordered && joinEnd && 'border-e-0 pe-1.5',
    className
  );
  if (props.onClick) {
    return (
      <button
        className={cn(
          classes,
          'cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-tone-ink active:opacity-(--opacity-disabled)'
        )}
        data-slot='word'
        data-variant={variant}
        ref={ref as React.Ref<HTMLButtonElement>}
        type='button'
        {...(props as React.ComponentPropsWithoutRef<'button'>)}
      />
    );
  }
  return (
    <span
      className={classes}
      data-slot='word'
      data-variant={variant}
      ref={ref as React.Ref<HTMLSpanElement>}
      {...(props as React.ComponentPropsWithoutRef<'span'>)}
    />
  );
});
