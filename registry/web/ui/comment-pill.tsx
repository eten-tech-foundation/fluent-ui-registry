'use client';

import { LockSimpleIcon, PauseIcon, PlayIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { ProgressRing, RoundButton } from '@/registry/web/ui/round-button';

/** A comment shows its last 30 bars. */
export const COMMENT_MAX_BARS = 30;
const BAR_MIN = 4;

export interface CommentBarsProps extends React.ComponentPropsWithoutRef<'div'> {
  /** The comment's levels, 0–1, oldest first. */
  levels: readonly number[];
  /** `played` bars are the ink. `marked` bars are lighter, except where playback has passed them. */
  tone?: 'played' | 'marked';
  /** How far through the whole comment playback is, 0–1. */
  playedTo?: number;
  /** The row's height in px: 28 in a resting pill, 44 when it's open or recording. */
  rowHeight?: number;
}

/** A comment's waveform: 2px bars, 4px apart, the newest at the end. */
export const CommentBars = React.forwardRef<HTMLDivElement, CommentBarsProps>(function CommentBars(
  { levels, tone = 'played', playedTo = 0, rowHeight = 28, className, style, ...props },
  ref
) {
  const shown = levels.slice(-COMMENT_MAX_BARS);
  const passed = Math.round(Math.min(1, Math.max(0, playedTo)) * levels.length);
  const played = Math.max(0, passed - (levels.length - shown.length));
  return (
    <div
      aria-hidden
      className={cn(
        'flex items-center gap-1 transition-[height] duration-release ease-standard',
        className
      )}
      data-slot='comment-bars'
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
});

export interface CommentPillProps extends Omit<React.ComponentPropsWithoutRef<'div'>, 'onSelect'> {
  levels: readonly number[];
  /** Like "Naomi's comment, 0:36 to 0:46". */
  label: string;
  /** Open: taller, ringed in the ink, with lighter bars and a play button at its end. */
  selected?: boolean;
  /** Selects the comment. */
  onSelect?: () => void;
  /** Plays the open comment. While it plays, the button shows Pause in a progress ring. */
  onPlay?: () => void;
  playing?: boolean;
  /** How far the comment has played, 0–1. */
  progress?: number;
  playLabel?: string;
  pauseLabel?: string;
  /** The progress ring's name, read with the percent. */
  playedLabel?: string;
}

/**
 * One saved comment in a reviewer's stack, as in Fluent Mobile's Range Review when the text pane
 * is off. Put the author's face beside it.
 */
export const CommentPill = React.forwardRef<HTMLDivElement, CommentPillProps>(function CommentPill(
  {
    levels,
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
        'inline-flex items-center self-start bg-surface-sunken transition-[height,border-radius,box-shadow] duration-release ease-standard',
        selected
          ? 'h-[76px] rounded-[var(--radius-scale-md)] ring-2 ring-fg-primary'
          : 'h-12 rounded-[24px]',
        className
      )}
      data-slot='comment-pill'
      data-state={selected ? 'open' : 'closed'}
      ref={ref}
      {...props}
    >
      <button
        aria-label={label}
        aria-pressed={selected}
        className={cn(
          'flex h-full cursor-pointer items-center rounded-[inherit] ps-4 outline-none focus-visible:ring-2 focus-visible:ring-tone-ink disabled:cursor-default',
          selected && onPlay ? 'pe-3' : 'pe-4'
        )}
        disabled={!onSelect}
        onClick={onSelect}
        type='button'
      >
        <CommentBars
          levels={levels}
          playedTo={playing ? progress : 0}
          rowHeight={selected ? 44 : 28}
          tone={selected ? 'marked' : 'played'}
        />
      </button>
      {selected && onPlay ? (
        playing ? (
          <ProgressRing className='-my-1 me-2' label={playedLabel} value={progress}>
            <RoundButton
              announceSelected={false}
              label={pauseLabel}
              onClick={onPlay}
              selected
              variant='flat'
            >
              <PauseIcon weight='fill' />
            </RoundButton>
          </ProgressRing>
        ) : (
          <RoundButton
            announceSelected={false}
            className='me-3'
            label={playLabel}
            onClick={onPlay}
            selected
            variant='flat'
          >
            <PlayIcon className='rtl:-scale-x-100' weight='fill' />
          </RoundButton>
        )
      ) : null}
    </div>
  );
});

export interface CommentCardProps extends React.ComponentPropsWithoutRef<'div'> {
  /** The locked range, like "0:36 – 0:46". */
  rangeLabel: string;
  /** The comment so far, oldest first. It grows as the reviewer speaks. */
  levels: readonly number[];
  /** Read out for the card. Defaults to "Recording a comment on 0:36 – 0:46". */
  label?: string;
}

/**
 * The comment being recorded, floating over the source text where its range starts. Opaque, so the
 * text under it never competes, and outlined in the comment yellow. Put the author's face beside it.
 */
export const CommentCard = React.forwardRef<HTMLDivElement, CommentCardProps>(function CommentCard(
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
      data-slot='comment-card'
      ref={ref}
      role='status'
      {...props}
    >
      <span className='flex items-center gap-1 text-meta text-fg-primary'>
        <LockSimpleIcon aria-hidden className='size-3.5 text-accent-comment' weight='fill' />
        <span className='truncate'>{rangeLabel}</span>
      </span>
      <CommentBars levels={levels} rowHeight={44} />
    </div>
  );
});
