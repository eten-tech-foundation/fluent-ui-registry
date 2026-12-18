'use client';

import {
  CaretLeftIcon,
  CaretRightIcon,
  CheckIcon,
  LockSimpleIcon,
  PauseIcon,
  PlayIcon,
  XIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { IconButton, ProgressRing } from '@/registry/web/ui/icon-button';

const quietButton =
  'grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-fg-secondary outline-none transition-colors duration-release ease-standard hover:bg-surface-default hover:text-fg-primary focus-visible:ring-2 focus-visible:ring-tone-ink disabled:pointer-events-none disabled:opacity-(--opacity-disabled) [&_svg]:size-4';

/** A compact note shows its last 30 bars. */
export const NOTE_MAX_BARS = 30;
const BAR_MIN = 4;

type NoteState = 'default' | 'selected' | 'resolved';

interface NoteCardCardProps extends React.ComponentPropsWithoutRef<'section'> {
  /** `card` floats a whole note beside the text. `compact` is one recording in a reviewer's stack. */
  size?: 'card';
  /** Ringed in the ink: this note is open, and its place in the take is selected too. */
  selected?: boolean;
  /** Handled: what the note says steps back to the secondary ink. */
  resolved?: boolean;
}

interface NoteCardCompactProps extends Omit<React.ComponentPropsWithoutRef<'div'>, 'onSelect'> {
  size: 'compact';
  /** The recording's levels, 0–1, oldest first. Leave out for a written comment. */
  levels?: readonly number[];
  /**
   * A written comment: one line at rest, up to four once open, in place of the bars. It has
   * nothing to play.
   */
  text?: string;
  /** Like "Naomi's comment, 0:36 to 0:46". */
  label: string;
  /** Open: taller, ringed in the ink, with lighter bars and a play button at its end. */
  selected?: boolean;
  /** Selects the note. */
  onSelect?: () => void;
  /** Plays the open note. While it plays, the button shows Pause in a progress ring. */
  onPlay?: () => void;
  playing?: boolean;
  /** How far the note has played, 0–1. */
  progress?: number;
  playLabel?: string;
  pauseLabel?: string;
  /** The progress ring's name, read with the percent. */
  playedLabel?: string;
}

export type NoteCardProps = NoteCardCardProps | NoteCardCompactProps;

/**
 * A reviewer's note. The `card` size floats beside the text it is about: who left it, its
 * recording, what it says, and what to do with it, built from the parts below. The `compact` size
 * is one saved recording in a reviewer's stack, as in Fluent Mobile's Range Review when the text
 * pane is off; put the author's avatar beside it.
 */
export const NoteCard = React.forwardRef<HTMLElement, NoteCardProps>(function NoteCard(props, ref) {
  if (props.size === 'compact') {
    return <CompactNote {...props} ref={ref as React.Ref<HTMLDivElement>} />;
  }
  const { size = 'card', selected = false, resolved = false, className, ...rest } = props;
  const state: NoteState = selected ? 'selected' : resolved ? 'resolved' : 'default';
  return (
    <section
      className={cn(
        'group/note-card flex w-72 flex-col gap-3 rounded-card bg-surface-highlight p-4 text-fg-primary shadow-raised transition-shadow duration-release ease-standard',
        selected ? 'inset-ring-2 inset-ring-fg-primary' : 'inset-ring-1 inset-ring-border-subtle',
        className
      )}
      data-size={size}
      data-slot='note-card'
      data-state={state}
      ref={ref}
      {...rest}
    />
  );
});

export interface NoteCardBarsProps extends React.ComponentPropsWithoutRef<'div'> {
  /** The recording's levels, 0–1, oldest first. */
  levels: readonly number[];
  /** `played` bars are the ink. `marked` bars are lighter, except where playback has passed them. */
  tone?: 'played' | 'marked';
  /** How far through the whole recording playback is, 0–1. */
  playedTo?: number;
  /** The row's height in px: 28 in a resting compact note, 44 when it's open or recording. */
  rowHeight?: number;
}

/** A compact note's waveform: 2px bars, 4px apart, the newest at the end. */
export const NoteCardBars = React.forwardRef<HTMLDivElement, NoteCardBarsProps>(
  function NoteCardBars(
    { levels, tone = 'played', playedTo = 0, rowHeight = 28, className, style, ...props },
    ref
  ) {
    const shown = levels.slice(-NOTE_MAX_BARS);
    const passed = Math.round(Math.min(1, Math.max(0, playedTo)) * levels.length);
    const played = Math.max(0, passed - (levels.length - shown.length));
    return (
      <div
        aria-hidden
        className={cn(
          'flex items-center gap-1 transition-[height] duration-release ease-standard',
          className
        )}
        data-slot='note-card-bars'
        ref={ref}
        style={{ height: rowHeight, ...style }}
        {...props}
      >
        {shown.map((level, i) => (
          <span
            key={i}
            className={cn(
              'w-0.5 shrink-0 rounded-full transition-[height,background-color] duration-release ease-standard',
              tone === 'marked' && i >= played ? 'bg-fg-secondary' : 'bg-fg-primary'
            )}
            style={{
              height: Math.round(BAR_MIN + Math.min(1, Math.max(0, level)) * (rowHeight - BAR_MIN)),
            }}
          />
        ))}
      </div>
    );
  }
);

const CompactNote = React.forwardRef<HTMLDivElement, NoteCardCompactProps>(function CompactNote(
  {
    size,
    levels = [],
    text,
    label,
    selected = false,
    onSelect,
    onPlay,
    playing = false,
    progress = 0,
    playLabel = 'Play the comment',
    pauseLabel = 'Pause the comment',
    playedLabel = 'Comment played',
    className,
    ...props
  },
  ref
) {
  return (
    <div
      className={cn(
        'inline-flex max-w-full items-center self-start bg-surface-sunken transition-[height,border-radius,box-shadow] duration-release ease-standard',
        selected ? 'rounded-[var(--radius-scale-md)] ring-2 ring-fg-primary' : 'rounded-[24px]',
        text === undefined ? (selected ? 'h-[76px]' : 'h-12') : 'min-h-12',
        className
      )}
      data-size={size}
      data-slot='note-card'
      data-state={selected ? 'selected' : 'default'}
      ref={ref}
      {...props}
    >
      <button
        aria-label={label}
        aria-pressed={selected}
        className={cn(
          'flex h-full min-w-0 cursor-pointer items-center rounded-[inherit] ps-4 text-start outline-none focus-visible:ring-2 focus-visible:ring-tone-ink disabled:cursor-default',
          selected && onPlay && text === undefined ? 'pe-3' : 'pe-4',
          text !== undefined && 'py-3'
        )}
        disabled={!onSelect}
        onClick={onSelect}
        type='button'
      >
        {text === undefined ? (
          <NoteCardBars
            levels={levels}
            playedTo={playing ? progress : 0}
            rowHeight={selected ? 44 : 28}
            tone={selected ? 'marked' : 'played'}
          />
        ) : (
          <span
            className={cn(
              'text-body-sm text-fg-primary',
              selected ? 'line-clamp-4' : 'line-clamp-1'
            )}
          >
            {text}
          </span>
        )}
      </button>
      {selected && onPlay && text === undefined ? (
        playing ? (
          <ProgressRing className='-my-1 me-2' label={playedLabel} value={progress}>
            <IconButton
              announceSelected={false}
              label={pauseLabel}
              onClick={onPlay}
              selected
              size='xl'
              variant='flat'
            >
              <PauseIcon weight='fill' />
            </IconButton>
          </ProgressRing>
        ) : (
          <IconButton
            announceSelected={false}
            className='me-3'
            label={playLabel}
            onClick={onPlay}
            selected
            size='xl'
            variant='flat'
          >
            <PlayIcon className='rtl:-scale-x-100' weight='fill' />
          </IconButton>
        )
      ) : null}
    </div>
  );
});

export interface NoteCardRecordingProps extends React.ComponentPropsWithoutRef<'div'> {
  /** The locked range, like "0:36 – 0:46". */
  rangeLabel: string;
  /** The recording so far, oldest first. It grows as the reviewer speaks. */
  levels: readonly number[];
  /** Read out for the card. Defaults to "Recording a comment on 0:36 – 0:46". */
  label?: string;
}

/**
 * The note being recorded, floating over the source text where its range starts. Opaque, so the
 * text under it never competes, and outlined in the comment amber. Put the author's avatar, with
 * the recording ring, beside it.
 */
export const NoteCardRecording = React.forwardRef<HTMLDivElement, NoteCardRecordingProps>(
  function NoteCardRecording(
    { rangeLabel, levels, label = `Recording a comment on ${rangeLabel}`, className, ...props },
    ref
  ) {
    return (
      <div
        aria-label={label}
        className={cn(
          'inline-flex flex-col gap-1 self-start rounded-[var(--radius-scale-md)] border-2 border-accent-comment bg-surface-sunken px-4 py-3 shadow-floating',
          className
        )}
        data-slot='note-card-recording'
        ref={ref}
        role='status'
        {...props}
      >
        <span className='flex items-center gap-1 text-meta text-fg-primary'>
          <LockSimpleIcon aria-hidden className='size-3.5 text-accent-comment' weight='fill' />
          <span className='truncate'>{rangeLabel}</span>
        </span>
        <NoteCardBars levels={levels} rowHeight={44} />
      </div>
    );
  }
);

export interface NoteCardWritingProps extends Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'onChange'
> {
  /** The locked range, like "0:36 – 0:46". */
  rangeLabel: string;
  /** Who's writing, shown after the range. */
  author?: string;
  value: string;
  onValueChange: (value: string) => void;
  /** Saves the comment. The check stays off while the comment is empty. */
  onSave: () => void;
  /** Defaults to "Write a comment on 0:36 – 0:46". */
  label?: string;
  placeholder?: string;
  saveLabel?: string;
}

/**
 * The note being written, in the place `NoteCardRecording` takes for a voice note: over the source
 * text where its range starts, outlined in the comment amber. The field takes focus, so the phone's
 * keyboard comes up, and the check saves it.
 */
export const NoteCardWriting = React.forwardRef<HTMLDivElement, NoteCardWritingProps>(
  function NoteCardWriting(
    {
      rangeLabel,
      author,
      value,
      onValueChange,
      onSave,
      label = `Write a comment on ${rangeLabel}`,
      placeholder = 'Write a comment',
      saveLabel = 'Save the comment',
      className,
      ...props
    },
    ref
  ) {
    return (
      <div
        className={cn(
          'flex flex-col gap-2 rounded-[var(--radius-scale-md)] border-2 border-accent-comment bg-surface-sunken px-4 py-3 shadow-floating',
          className
        )}
        data-slot='note-card-writing'
        ref={ref}
        {...props}
      >
        <span className='flex items-center gap-1 text-meta text-fg-primary'>
          <LockSimpleIcon aria-hidden className='size-3.5 text-accent-comment' weight='fill' />
          <span className='truncate'>{author ? `${rangeLabel} · ${author}` : rangeLabel}</span>
        </span>
        <textarea
          aria-label={label}
          autoFocus
          className='field-sizing-content min-h-12 w-full resize-none bg-transparent text-body text-fg-primary outline-none placeholder:text-fg-secondary'
          onChange={event => onValueChange(event.target.value)}
          placeholder={placeholder}
          rows={2}
          value={value}
        />
        <IconButton
          className='self-end'
          disabled={value.trim() === ''}
          label={saveLabel}
          onClick={onSave}
          selected
          announceSelected={false}
          size='xl'
          variant='flat'
        >
          <CheckIcon weight='bold' />
        </IconButton>
      </div>
    );
  }
);

export interface NoteCardHeaderProps extends React.ComponentPropsWithoutRef<'header'> {
  /** The reviewer's avatar, at `md`. */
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
                className={cn(
                  'text-meta',
                  statusEmphasis
                    ? 'text-tone-ink'
                    : 'text-fg-secondary group-data-[state=selected]/note-card:text-tone-ink'
                )}
                data-slot='note-card-status'
              >
                {status}
              </span>
            )}
          </div>
          {meta != null && (
            <span className='text-meta text-fg-secondary tabular-nums group-data-[state=selected]/note-card:text-tone-ink'>
              {meta}
            </span>
          )}
        </div>
        {onClose && (
          <button
            aria-label={closeLabel}
            className={cn(quietButton, 'size-8')}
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

/** What the reviewer said, in their words. Steps back once the note is resolved. */
export const NoteCardTranscript = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentPropsWithoutRef<'p'>
>(function NoteCardTranscript({ className, ...props }, ref) {
  return (
    <p
      className={cn(
        'text-body-sm transition-colors duration-release ease-standard group-data-[state=resolved]/note-card:text-fg-secondary',
        className
      )}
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
