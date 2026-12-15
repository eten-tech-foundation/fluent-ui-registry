'use client';

import { PauseIcon, PlayIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { buttonVariantStyles } from '@/registry/web/ui/button-variants';
import { formatTime, WaveformBars } from '@/registry/web/ui/waveform';

export interface AudioClipProps extends React.ComponentPropsWithoutRef<'div'> {
  bars: readonly number[];
  /** Length of the clip, in seconds. */
  duration: number;
  /** How much has played, 0–1. */
  progress?: number;
  playing?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  /** The play button's name, like "Play Marta's note". */
  playLabel: string;
  /** The button's name while playing, like "Pause". */
  pauseLabel: string;
  size?: 'sm' | 'md';
  /**
   * `bubble` sets the clip in a sunken pill with the play button at its end, like a comment in
   * Fluent Mobile's comment stack.
   */
  variant?: 'plain' | 'bubble';
  /** Outlines a bubble in the ink, like the comment that is open. */
  selected?: boolean;
}

const sizes = {
  sm: { button: 'size-7 [&_svg]:size-3', bars: 'h-4' },
  md: { button: 'size-9 [&_svg]:size-4', bars: 'h-8' },
};

/** A short recording, like a reviewer's comment or a reply: a play button, its waveform, and its length. */
export const AudioClip = React.forwardRef<HTMLDivElement, AudioClipProps>(function AudioClip(
  {
    bars,
    duration,
    progress = 0,
    playing = false,
    onPlayingChange,
    playLabel,
    pauseLabel,
    size = 'md',
    variant = 'plain',
    selected = false,
    className,
    ...props
  },
  ref
) {
  const bubble = variant === 'bubble';
  return (
    <div
      className={cn(
        'flex items-center gap-2.5',
        bubble &&
          'rounded-[var(--radius-scale-full)] border-2 border-transparent bg-surface-sunken py-1 ps-5 pe-1 transition-[border-color,border-radius] duration-release ease-standard',
        bubble && selected && 'rounded-[var(--radius-scale-md)] border-fg-primary',
        className
      )}
      data-slot='audio-clip'
      data-state={playing ? 'playing' : 'paused'}
      data-variant={variant}
      ref={ref}
      {...props}
    >
      <button
        aria-label={playing ? pauseLabel : playLabel}
        className={cn(
          'grid shrink-0 cursor-pointer place-items-center rounded-full transition-[background-color] duration-release ease-standard outline-none focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default',
          // Flat: a clip sits in a card, and keys only play on the player's deck.
          bubble ? cn(buttonVariantStyles.solid, 'order-last') : buttonVariantStyles.inverse,
          sizes[size].button
        )}
        data-state={playing ? 'on' : 'off'}
        onClick={() => onPlayingChange?.(!playing)}
        type='button'
      >
        {playing ? (
          <PauseIcon weight='fill' />
        ) : (
          <PlayIcon className='rtl:-scale-x-100' weight='fill' />
        )}
      </button>
      <WaveformBars
        bars={bars}
        className={cn('min-w-0 flex-1', sizes[size].bars)}
        progress={progress}
      />
      <span className='shrink-0 text-meta text-fg-secondary tabular-nums'>
        {formatTime(duration)}
      </span>
    </div>
  );
});
