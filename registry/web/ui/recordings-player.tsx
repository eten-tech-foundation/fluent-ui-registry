'use client';

import {
  CaretDownIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CaretUpIcon,
  PauseIcon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
  WarningIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { ColorModeScope } from '@/registry/web/lib/scope';
import { Button } from '@/registry/web/ui/button';
import { IconButton } from '@/registry/web/ui/icon-button';
import { Key, KeyDeck } from '@/registry/web/ui/key';
import { formatTime, Waveform, WaveformBars, type WaveformMark } from '@/registry/web/ui/waveform';

export interface RecordingsPlayerTakes {
  /** How many takes there are of the verse. */
  count: number;
  /** The take showing, from 1. */
  current: number;
  onCurrentChange: (take: number) => void;
  /** What's wrong, in words, like "2 takes for verse 24". */
  label: string;
  /** Keeps the take showing. Leave it out for anyone who can't choose, so the button doesn't show. */
  onKeep?: () => void;
  /** Defaults to "Keep this take". */
  keepLabel?: string;
}

export interface RecordingsPlayerProps extends Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'title' | 'onSeek'
> {
  /** Expanded shows the deck, the details and the whole waveform; small shows one key and a short wave. */
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** What's playing, like "Verse 23", or "Verse 24 · take 1" when takes conflict. */
  title: string;
  /** Whose recording it is, like "Audio draft 2 · Ana R.". Expanded only. */
  detail?: string;
  /** Loudness of each slice of the recording, 0–1. */
  bars: readonly number[];
  /** Length of the recording, in seconds. */
  duration: number;
  /** Where playback is, in seconds. */
  position: number;
  onSeek?: (position: number) => void;
  /** Where each verse starts, set in the waveform as chips. */
  marks?: readonly WaveformMark[];
  playing?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  /** Defaults to "Play" and the title. */
  playLabel?: string;
  /** Defaults to "Pause". */
  pauseLabel?: string;
  /** Leave out to turn the key off, like at the first verse. */
  onPrevious?: () => void;
  onNext?: () => void;
  /** Default to "Previous verse" and "Next verse". */
  previousLabel?: string;
  nextLabel?: string;
  /** More than one take of the verse: names the conflict, steps through the takes, and can keep one. */
  takes?: RecordingsPlayerTakes;
  /** Default to "Open the player" and "Make the player small". */
  expandLabel?: string;
  collapseLabel?: string;
}

/**
 * The recordings player that floats over a chapter's text, in the corner of the text column. A deck
 * of hardware keys sits flush against an accent screen, like Fluent Mobile's player. Small, it's one
 * key and the verse playing; expanded, it adds previous and next verse, whose recording it is, the
 * time, and the waveform with each verse's start set in it. A conflict adds a row to step through
 * the takes and keep one. Hovering shows the chevron that resizes it.
 */
export const RecordingsPlayer = React.forwardRef<HTMLDivElement, RecordingsPlayerProps>(
  function RecordingsPlayer(
    {
      expanded = false,
      onExpandedChange,
      title,
      detail,
      bars,
      duration,
      position,
      onSeek,
      marks,
      playing = false,
      onPlayingChange,
      playLabel,
      pauseLabel = 'Pause',
      onPrevious,
      onNext,
      previousLabel = 'Previous verse',
      nextLabel = 'Next verse',
      takes,
      expandLabel = 'Open the player',
      collapseLabel = 'Make the player small',
      className,
      ...props
    },
    ref
  ) {
    const conflict = takes && takes.count > 1 ? takes : undefined;
    // The row slides shut once the conflict is settled, so it keeps the last takes it showed.
    const lastConflict = React.useRef(conflict);
    if (conflict) lastConflict.current = conflict;
    const shown = conflict ?? lastConflict.current;
    const takesOpen = expanded && Boolean(conflict);
    const play = (
      <Key
        active={playing}
        announceLatched={false}
        className='h-auto'
        label={playing ? pauseLabel : (playLabel ?? `Play ${title}`)}
        size='sm'
        onClick={() => onPlayingChange?.(!playing)}
      >
        {playing ? <PauseIcon weight='fill' /> : <PlayIcon weight='fill' />}
      </Key>
    );
    // Shown on hover, and always where there's no hover. Takes the place of the time, which lets
    // clicks through to it.
    const resize = (
      <IconButton
        // In the screen's top corner, the same 6px from the top and the end.
        className='absolute end-1.5 top-1.5 opacity-0 group-hover/player:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100'
        data-slot='recordings-player-resize'
        label={expanded ? collapseLabel : expandLabel}
        size='sm'
        tooltip={false}
        variant='ghost'
        onClick={() => onExpandedChange?.(!expanded)}
      >
        {expanded ? <CaretDownIcon /> : <CaretUpIcon />}
      </IconButton>
    );
    const swap =
      'pointer-events-none transition-opacity duration-release ease-standard group-hover/player:opacity-0 group-has-[[data-slot=recordings-player-resize]:focus-visible]/player:opacity-0 [@media(hover:none)]:opacity-0';

    return (
      <div
        className={cn(
          'group/player inline-flex max-w-full flex-col rounded-s-[var(--radius-scale-xs)] rounded-e-[var(--radius-scale-md)] border border-border-subtle bg-surface-raised p-0.5 text-fg-primary shadow-floating',
          // Expanded is as wide as a reading column allows; small hugs the verse. It eases between them.
          'transition-[width] duration-release ease-standard motion-reduce:transition-none',
          expanded ? 'w-[680px]' : 'w-[252px]',
          className
        )}
        data-mode='hardware'
        data-size={expanded ? 'expanded' : 'mini'}
        data-slot='recordings-player'
        ref={ref}
        {...props}
      >
        {/* A set height for each size, so the change in height eases along with the width. The deck and
            screen corners are the player's minus its 1px border and 2px padding, so they run parallel. */}
        <div
          className={cn(
            'flex items-stretch overflow-hidden transition-[height] duration-release ease-standard motion-reduce:transition-none',
            expanded ? 'h-[86px]' : 'h-14'
          )}
        >
          <KeyDeck
            className={cn(
              'shrink-0 overflow-hidden rounded-s-[calc(var(--radius-scale-xs)-3px)] transition-[width] duration-release ease-standard motion-reduce:transition-none',
              expanded ? 'w-44' : 'w-15'
            )}
          >
            {play}
            {expanded ? (
              <>
                <Key
                  className='h-auto'
                  disabled={!onPrevious}
                  label={previousLabel}
                  size='sm'
                  onClick={onPrevious}
                >
                  <SkipBackIcon weight='fill' />
                </Key>
                <Key
                  className='h-auto'
                  disabled={!onNext}
                  label={nextLabel}
                  size='sm'
                  onClick={onNext}
                >
                  <SkipForwardIcon weight='fill' />
                </Key>
              </>
            ) : null}
          </KeyDeck>
          <ColorModeScope
            className={cn(
              'relative flex min-w-0 flex-1 rounded-e-[calc(var(--radius-scale-md)-3px)] bg-bg-default text-fg-primary motion-safe:animate-fade-in',
              expanded
                ? 'flex-col gap-1.5 px-3.5 py-2.5'
                : // The small screen is one button: it follows the ghost and row rule, lighter on hover, sunken while pressed.
                  'items-center gap-3 px-3 py-2 transition-colors duration-release ease-standard has-[[data-slot=recordings-player-resize]:active]:bg-surface-sunken has-[[data-slot=recordings-player-resize]:active]:duration-press has-[[data-slot=recordings-player-resize]:hover]:bg-surface-default motion-reduce:transition-none'
            )}
            key={expanded ? 'expanded' : 'mini'}
            mode='accent'
          >
            {expanded ? (
              <>
                <div className='flex min-w-0 items-center gap-2'>
                  <span className='text-label whitespace-nowrap'>{title}</span>
                  {detail ? (
                    <span className='truncate text-meta text-fg-secondary'>{detail}</span>
                  ) : null}
                  <span className='relative ms-auto grid h-5 shrink-0 place-items-center'>
                    <span
                      className={cn(
                        'col-start-1 row-start-1 text-meta whitespace-nowrap text-fg-secondary tabular-nums',
                        swap
                      )}
                    >
                      {formatTime(position)} / {formatTime(duration)}
                    </span>
                  </span>
                </div>
                {resize}
                <Waveform
                  bars={bars}
                  duration={duration}
                  label={title}
                  marks={marks}
                  marksPlacement='inline'
                  position={position}
                  size='sm'
                  onSeek={onSeek}
                />
              </>
            ) : (
              <>
                <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
                  <span className='truncate text-label'>{title}</span>
                  <WaveformBars
                    className='h-4.5'
                    bars={bars}
                    progress={duration > 0 ? position / duration : 0}
                  />
                </div>
                <span className='relative grid shrink-0 place-items-center'>
                  <span
                    className={cn(
                      'col-start-1 row-start-1 flex items-center gap-2 text-meta whitespace-nowrap tabular-nums',
                      swap
                    )}
                  >
                    {conflict ? (
                      <span className='flex items-center gap-1 text-tone-ink' data-tone='warning'>
                        <WarningIcon aria-hidden className='size-4' weight='fill' />
                        {conflict.count} takes
                      </span>
                    ) : (
                      <span className='text-fg-secondary'>{formatTime(position)}</span>
                    )}
                  </span>
                  {/* The chevron says it opens; the whole screen is the button. */}
                  <span
                    aria-hidden
                    className='col-start-1 row-start-1 flex h-5 items-center justify-self-end text-fg-primary opacity-0 transition-opacity duration-release ease-standard group-hover/player:opacity-100 group-has-[[data-slot=recordings-player-resize]:focus-visible]/player:opacity-100 [@media(hover:none)]:opacity-100'
                  >
                    <CaretUpIcon className='size-4' />
                  </span>
                </span>
                <button
                  aria-label={expandLabel}
                  // Transparent: the screen behind it takes the hover and pressed colours.
                  className='absolute inset-0 cursor-pointer rounded-e-[calc(var(--radius-scale-md)-3px)] outline-none focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-inset'
                  data-slot='recordings-player-resize'
                  type='button'
                  onClick={() => onExpandedChange?.(true)}
                />
              </>
            )}
          </ColorModeScope>
        </div>
        {/* Always there, shut, so the row slides open the first time a conflict shows too. */}
        <div
          className={cn(
            'grid transition-[grid-template-rows] duration-release ease-standard motion-reduce:transition-none',
            takesOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
          )}
          data-state={takesOpen ? 'open' : 'closed'}
          inert={!takesOpen}
        >
          <div className='min-h-0 overflow-hidden'>
            {shown ? (
              <div
                // Keep this take sits 7px from the bottom and the end (row padding plus the player's 2px padding and border).
                className='flex items-center gap-2 ps-2.5 pe-1 pt-1.5 pb-1'
                data-slot='recordings-player-takes'
              >
                <WarningIcon
                  aria-hidden
                  className='size-[18px] shrink-0 text-tone-ink'
                  data-tone='warning'
                  weight='fill'
                />
                <span className='text-label'>{shown.label}</span>
                <span className='ms-auto flex items-center gap-2'>
                  <IconButton
                    disabled={shown.current <= 1}
                    label='Previous take'
                    size='sm'
                    variant='ghost'
                    onClick={() => shown.onCurrentChange(shown.current - 1)}
                  >
                    <CaretLeftIcon className='rtl:-scale-x-100' />
                  </IconButton>
                  <span aria-live='polite' className='text-meta whitespace-nowrap tabular-nums'>
                    Take {shown.current} of {shown.count}
                  </span>
                  <IconButton
                    disabled={shown.current >= shown.count}
                    label='Next take'
                    size='sm'
                    variant='ghost'
                    onClick={() => shown.onCurrentChange(shown.current + 1)}
                  >
                    <CaretRightIcon className='rtl:-scale-x-100' />
                  </IconButton>
                  {shown.onKeep ? (
                    <Button size='sm' variant='solid' onClick={shown.onKeep}>
                      {shown.keepLabel ?? 'Keep this take'}
                    </Button>
                  ) : null}
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  }
);
