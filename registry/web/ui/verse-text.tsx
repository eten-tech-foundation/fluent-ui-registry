'use client';

import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

/** Scripture set for reading aloud and listening along. Holds `Verse`s. */
export const VerseText = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  function VerseText({ className, ...props }, ref) {
    return (
      <div
        className={cn('flex flex-col gap-4 text-reading text-fg-primary', className)}
        data-slot='verse-text'
        ref={ref}
        {...props}
      />
    );
  }
);

export interface VerseProps extends React.ComponentPropsWithoutRef<'p'> {
  /** The verse number, set small before the text. */
  number: number | string;
  /** Fades the verse back, like the verses not playing while the take plays. */
  dimmed?: boolean;
}

export const Verse = React.forwardRef<HTMLParagraphElement, VerseProps>(function Verse(
  { number, dimmed = false, className, children, ...props },
  ref
) {
  return (
    <p
      className={cn(
        'transition-colors duration-release ease-standard',
        dimmed && 'text-fg-secondary',
        className
      )}
      data-slot='verse'
      data-state={dimmed ? 'dimmed' : undefined}
      ref={ref}
      {...props}
    >
      <span className='me-1.5 align-super font-display text-label text-fg-secondary tabular-nums select-none'>
        {number}
      </span>
      {children}
    </p>
  );
});

export interface VerseMarkProps extends Omit<React.ComponentPropsWithoutRef<'span'>, 'onSelect'> {
  /**
   * A reviewer's comment is filled, like Fluent Mobile's peer check. A translation note is
   * outlined, like mobile's note words.
   */
  kind?: 'comment' | 'note';
  /** How many open notes are on this phrase. More than one adds a light fill inside a note's outline. */
  count?: number;
  /** Every comment or note on it is handled: the mark goes quiet. */
  resolved?: boolean;
  /** Its comment or note is open. */
  selected?: boolean;
  /** Its comment or note is playing. It looks selected. */
  playing?: boolean;
  /** A comment on it is being recorded: outlined in the comment amber. */
  recording?: boolean;
  /**
   * The phrase was changed: a dashed underline in the text's own color, with no fill. It keeps the
   * underline under a recording's outline or a selected fill.
   */
  edited?: boolean;
  /** Makes the phrase a button that opens its comment or note. */
  onSelect?: () => void;
  /**
   * Squares off the side that touches the mark before it and overlaps their borders, so the two read
   * as one band. Comments also drop the padding there, so the fills meet at the text. Each still
   * closes where a line wraps.
   */
  joinStart?: boolean;
  /** The same, for the mark after it. */
  joinEnd?: boolean;
}

/**
 * A phrase in a verse that a comment or note is about. It stays inline, so it wraps with the text.
 * Set `joinStart` and `joinEnd` where marks touch. In accent mode an open comment is navy and a
 * selected one is bone, as in mobile's peer check.
 */
export const VerseMark = React.forwardRef<HTMLSpanElement, VerseMarkProps>(function VerseMark(
  {
    kind = 'comment',
    count = 1,
    resolved = false,
    selected = false,
    playing = false,
    recording = false,
    edited = false,
    onSelect,
    joinStart = false,
    joinEnd = false,
    className,
    onKeyDown,
    ...props
  },
  ref
) {
  const state = recording
    ? 'recording'
    : playing
      ? 'playing'
      : selected
        ? 'selected'
        : edited
          ? 'edited'
          : resolved
            ? 'resolved'
            : 'open';
  return (
    <span
      aria-pressed={onSelect ? selected : undefined}
      className={cn(
        'rounded-chip border-2 [box-decoration-break:clone] px-1 transition-[background-color,border-color,color] duration-release ease-standard',
        (state === 'playing' || state === 'selected') && 'border-transparent bg-tone text-tone-fg',
        state === 'recording' && 'border-accent-comment text-fg-primary',
        state === 'open' &&
          (kind === 'comment'
            ? 'border-transparent bg-surface-sunken text-fg-primary'
            : cn('border-tone text-fg-primary', count > 1 && 'bg-tone-tint')),
        state === 'resolved' && 'border-fg-inactive',
        state === 'edited' && 'border-transparent text-fg-primary',
        edited && 'underline decoration-dashed decoration-[length:1.5px] underline-offset-4',
        joinStart && '-ms-0.5 rounded-s-none',
        joinEnd && 'rounded-e-none',
        kind === 'comment' && joinStart && 'ps-0',
        kind === 'comment' && joinEnd && 'pe-0',
        onSelect &&
          'cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-1 focus-visible:ring-offset-bg-default',
        className
      )}
      data-slot='verse-mark'
      data-edited={edited || undefined}
      data-kind={kind}
      data-state={state}
      onClick={onSelect}
      onKeyDown={event => {
        onKeyDown?.(event);
        if (onSelect && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          onSelect();
        }
      }}
      ref={ref}
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
      {...props}
    />
  );
});
