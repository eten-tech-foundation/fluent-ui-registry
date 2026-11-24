'use client';

import { CaretLeftIcon, CaretRightIcon, XIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

const quietButton =
  'grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-fg-secondary outline-none transition-colors duration-release ease-standard hover:bg-surface-default hover:text-fg-primary focus-visible:ring-2 focus-visible:ring-tone-ink disabled:pointer-events-none disabled:opacity-(--opacity-disabled) [&_svg]:size-4';

/**
 * A reviewer's note, floating beside the text it is about: who left it, its recording, what it
 * says, and what to do with it. Build it from the parts below.
 */
export const NoteCard = React.forwardRef<HTMLElement, React.ComponentPropsWithoutRef<'section'>>(
  function NoteCard({ className, ...props }, ref) {
    return (
      <section
        className={cn(
          'flex w-72 flex-col gap-3 rounded-card bg-surface-highlight p-4 text-fg-primary shadow-floating',
          className
        )}
        data-slot='note-card'
        ref={ref}
        {...props}
      />
    );
  }
);

export interface NoteCardHeaderProps extends React.ComponentPropsWithoutRef<'header'> {
  /** The reviewer's avatar. */
  avatar?: React.ReactNode;
  author: React.ReactNode;
  /** A short state after the name, like "New" or "For Ana". */
  status?: React.ReactNode;
  /** Draws the status in the accent color, for states that need attention. */
  statusEmphasis?: boolean;
  /** Where the note is, like "V22 · 0:03–0:05". */
  meta?: React.ReactNode;
  onClose?: () => void;
  closeLabel?: string;
}

export const NoteCardHeader = React.forwardRef<HTMLElement, NoteCardHeaderProps>(
  function NoteCardHeader(
    {
      avatar,
      author,
      status,
      statusEmphasis = false,
      meta,
      onClose,
      closeLabel = 'Close',
      className,
      ...props
    },
    ref
  ) {
    return (
      <header
        className={cn('flex items-start gap-2.5', className)}
        data-slot='note-card-header'
        ref={ref}
        {...props}
      >
        {avatar}
        <div className='flex min-w-0 flex-1 flex-col'>
          <div className='flex items-baseline gap-2'>
            <span className='truncate text-label'>{author}</span>
            {status != null && status !== '' && (
              <span
                className={cn('text-meta', statusEmphasis ? 'text-tone-ink' : 'text-fg-secondary')}
                data-slot='note-card-status'
              >
                {status}
              </span>
            )}
          </div>
          {meta != null && <span className='text-meta text-fg-secondary tabular-nums'>{meta}</span>}
        </div>
        {onClose && (
          <button
            aria-label={closeLabel}
            className={cn(quietButton, '-me-1.5 -mt-1')}
            onClick={onClose}
            type='button'
          >
            <XIcon />
          </button>
        )}
      </header>
    );
  }
);

/** A small caption, like where playback starts. */
export const NoteCardCaption = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentPropsWithoutRef<'p'>
>(function NoteCardCaption({ className, ...props }, ref) {
  return (
    <p
      className={cn('-mt-1 text-meta text-fg-secondary', className)}
      data-slot='note-card-caption'
      ref={ref}
      {...props}
    />
  );
});

/** What the reviewer said, in their words. */
export const NoteCardTranscript = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentPropsWithoutRef<'p'>
>(function NoteCardTranscript({ className, ...props }, ref) {
  return (
    <p
      className={cn('text-body', className)}
      data-slot='note-card-transcript'
      ref={ref}
      {...props}
    />
  );
});

/** The note in the team's working language. */
export const NoteCardTranslation = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentPropsWithoutRef<'p'>
>(function NoteCardTranslation({ className, ...props }, ref) {
  return (
    <p
      className={cn('-mt-1.5 text-body-sm text-fg-secondary', className)}
      data-slot='note-card-translation'
      ref={ref}
      {...props}
    />
  );
});

/** Holds the buttons that act on the note, like Reply and Resolve. */
export const NoteCardActions = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<'div'>
>(function NoteCardActions({ className, ...props }, ref) {
  return (
    <div
      className={cn('flex flex-wrap gap-2', className)}
      data-slot='note-card-actions'
      ref={ref}
      {...props}
    />
  );
});

export interface NoteCardFooterProps extends React.ComponentPropsWithoutRef<'footer'> {
  /** Which note this is, like "Note 1 of 6". */
  position: React.ReactNode;
  onPrevious?: () => void;
  onNext?: () => void;
  previousLabel?: string;
  nextLabel?: string;
}

/** Steps through the notes on the passage. */
export const NoteCardFooter = React.forwardRef<HTMLElement, NoteCardFooterProps>(
  function NoteCardFooter(
    {
      position,
      onPrevious,
      onNext,
      previousLabel = 'Previous note',
      nextLabel = 'Next note',
      className,
      ...props
    },
    ref
  ) {
    return (
      <footer
        className={cn('flex items-center gap-1 border-t border-border-subtle pt-3', className)}
        data-slot='note-card-footer'
        ref={ref}
        {...props}
      >
        <span className='flex-1 text-meta text-fg-secondary tabular-nums'>{position}</span>
        <button
          aria-label={previousLabel}
          className={quietButton}
          disabled={!onPrevious}
          onClick={onPrevious}
          type='button'
        >
          <CaretLeftIcon className='rtl:-scale-x-100' />
        </button>
        <button
          aria-label={nextLabel}
          className={cn(quietButton, '-me-1.5')}
          disabled={!onNext}
          onClick={onNext}
          type='button'
        >
          <CaretRightIcon className='rtl:-scale-x-100' />
        </button>
      </footer>
    );
  }
);
