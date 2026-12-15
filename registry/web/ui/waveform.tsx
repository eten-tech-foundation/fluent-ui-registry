'use client';

import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

/** Seconds as m:ss, like "1:05". */
export function formatTime(seconds: number): string {
  const whole = Math.max(0, Math.round(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const pct = (fraction: number) => `${clamp01(fraction) * 100}%`;

/** One bar every 6px, as on Fluent Mobile: a 2px bar and space/4 to the next. */
const BAR_PITCH = 6;
const BAR_GAP = 4;

/** Fits the bars to the width at one per BAR_PITCH, keeping each slot's loudest bar. Never adds bars. */
export function fitBars(bars: readonly number[], width: number): readonly number[] {
  const fit = Math.floor((width + BAR_GAP) / BAR_PITCH);
  if (width <= 0 || fit <= 0 || fit >= bars.length) return bars;
  return Array.from({ length: fit }, (_, i) => {
    const from = Math.floor((i * bars.length) / fit);
    const to = Math.max(from + 1, Math.floor(((i + 1) * bars.length) / fit));
    return Math.max(...bars.slice(from, to));
  });
}

/** Height of one bracket lane above the bars: a 24px avatar and the gap above it. */
const LANE = 32;

export interface WaveformBarsProps extends React.ComponentPropsWithoutRef<'div'> {
  /** Loudness of each slice of the audio, 0–1, evenly spaced from start to end. */
  bars: readonly number[];
  /** How much has played, 0–1. Played bars are darker. */
  progress?: number;
  /** A stretch to pick out in the accent color, as fractions of the whole, like a note's range. */
  highlight?: readonly [number, number];
  /** Stretches, as fractions of the width, where no bars are drawn, such as behind a mark. */
  gaps?: readonly (readonly [number, number])[];
}

/**
 * Just the bars, for a small clip or a custom layout: 2px rounded bars, one every 6px, like Fluent
 * Mobile's wave. Given more bars than fit, it keeps the loudest in each slot. They run with the text
 * direction.
 */
export const WaveformBars = React.forwardRef<HTMLDivElement, WaveformBarsProps>(
  function WaveformBars({ bars: given, progress = 0, highlight, gaps, className, ...props }, ref) {
    const own = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => own.current as HTMLDivElement);
    const [width, setWidth] = React.useState(0);
    React.useEffect(() => {
      const node = own.current;
      if (!node || typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
      observer.observe(node);
      return () => observer.disconnect();
    }, []);
    const bars = React.useMemo(() => fitBars(given, width), [given, width]);
    const count = Math.max(1, bars.length);
    return (
      <div
        aria-hidden
        className={cn(
          'flex h-full w-full items-center justify-between gap-1 overflow-hidden',
          className
        )}
        data-slot='waveform-bars'
        ref={own}
        {...props}
      >
        {bars.map((bar, i) => {
          const middle = (i + 0.5) / count;
          // Rounded so server and browser print the same style, whatever float noise the bars carry.
          const height = Math.round(Math.max(12, clamp01(bar) * 100) * 100) / 100;
          const picked = highlight && middle >= highlight[0] && middle <= highlight[1];
          const hidden = gaps?.some(([from, to]) => middle >= from && middle <= to);
          return (
            <span
              key={i}
              className={cn(
                'w-0.5 shrink-0 rounded-full transition-colors duration-release ease-standard',
                hidden && 'invisible',
                picked ? 'bg-tone' : middle <= progress ? 'bg-fg-primary' : 'bg-fg-inactive'
              )}
              style={{ height: `${height}%` }}
            />
          );
        })}
      </div>
    );
  }
);

const DurationContext = React.createContext(0);

export interface WaveformMark {
  /** Where the mark sits, in seconds. */
  at: number;
  /** Shown in a chip under the bars, like a verse number. Keep it to three characters. */
  label: string;
}

export interface WaveformProps extends Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'onChange' | 'aria-label'
> {
  bars: readonly number[];
  /** Length of the audio, in seconds. */
  duration: number;
  /** Where playback is, in seconds. */
  position: number;
  /** The slider's name for screen readers, like "Take 2". */
  label: string;
  /** Read out with the position. Defaults to "0:12 of 0:33". */
  valueText?: (position: number, duration: number) => string;
  /** Chips for points in the audio, like where each verse starts. They darken once playback reaches them. */
  marks?: readonly WaveformMark[];
  /**
   * `below` sets the marks in a row under the bars. `inline` sets them in the bars themselves, for a
   * player with no room for a second row.
   */
  marksPlacement?: 'below' | 'inline';
  /** `md` is 52px of bars; `sm` is 40px, for a compact player. */
  size?: 'sm' | 'md';
  /** Picks out a stretch in the accent color, in seconds. */
  highlight?: readonly [number, number];
  /** Rows of room above the bars for region brackets. One per lane the regions use. */
  lanes?: number;
  /** Called with the new position, in seconds, on a click, drag, or arrow key. */
  onSeek?: (position: number) => void;
}

const STEP = 5;
/** Clear space between an inline mark and the bars either side: space/12, as on Fluent Mobile. */
const CLEAR = 12;

/**
 * A take's waveform, as a slider: click, drag, or use the arrow keys to move through it. Put
 * `WaveformRegion`s inside to mark notes on the audio.
 */
export const Waveform = React.forwardRef<HTMLDivElement, WaveformProps>(function Waveform(
  {
    bars,
    duration,
    position,
    label,
    valueText = (at, total) => `${formatTime(at)} of ${formatTime(total)}`,
    marks,
    marksPlacement = 'below',
    size = 'md',
    highlight,
    lanes = 0,
    onSeek,
    className,
    children,
    style,
    ...props
  },
  ref
) {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(0);
  React.useEffect(() => {
    const track = trackRef.current;
    if (!track || marksPlacement !== 'inline' || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(track);
    return () => observer.disconnect();
  }, [marksPlacement]);
  const dragging = React.useRef(false);
  const total = Math.max(duration, 0.001);
  const fraction = position / total;

  const seekTo = (clientX: number) => {
    const track = trackRef.current;
    if (!track || !onSeek) return;
    const box = track.getBoundingClientRect();
    const rtl = getComputedStyle(track).direction === 'rtl';
    const offset = rtl ? box.right - clientX : clientX - box.left;
    onSeek(clamp01(offset / box.width) * duration);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!onSeek) return;
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    const moves: Record<string, number> = {
      [forward]: position + STEP,
      ArrowUp: position + STEP,
      [back]: position - STEP,
      ArrowDown: position - STEP,
      Home: 0,
      End: duration,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onSeek(Math.min(duration, Math.max(0, next)));
  };

  // Inline marks sit in a gap in the bars: the chip's width plus CLEAR on each side, so no bar runs under it.
  const gaps =
    marksPlacement === 'inline' && marks && width > 0
      ? marks.map(mark => {
          const start = (mark.at / total) * width;
          const chip = mark.label.length > 2 ? 32 : 24;
          // Bars sit in 6px slots, so the clear space lands within a few px of CLEAR; this keeps it centred there.
          const pad = CLEAR - 1;
          return [(start - pad) / width, (start + chip + pad) / width] as const;
        })
      : undefined;

  const chips = marks?.map(mark => (
    <span
      key={`${mark.at}-${mark.label}`}
      className={cn(
        'absolute grid h-6 min-w-6 place-items-center rounded-[var(--radius-scale-sm)] px-1 text-label text-fg-on-inverse tabular-nums transition-colors duration-release ease-standard',
        marksPlacement === 'inline' ? 'top-1/2 -translate-y-1/2' : 'top-0',
        position >= mark.at ? 'bg-surface-inverse' : 'bg-surface-inverse-muted'
      )}
      data-slot='waveform-mark'
      data-state={position >= mark.at ? 'reached' : undefined}
      style={{ insetInlineStart: pct(mark.at / total) }}
    >
      {mark.label}
    </span>
  ));

  return (
    <DurationContext.Provider value={total}>
      <div
        className={cn('group/waveform flex flex-col gap-1.5', className)}
        data-slot='waveform'
        ref={ref}
        style={lanes > 0 ? { paddingBlockStart: lanes * LANE, ...style } : style}
        {...props}
      >
        <div className={cn('relative', size === 'sm' ? 'h-10' : 'h-13')} data-size={size}>
          <div
            aria-label={label}
            aria-valuemax={Math.round(duration)}
            aria-valuemin={0}
            aria-valuenow={Math.round(position)}
            aria-valuetext={valueText(position, duration)}
            className={cn(
              'absolute inset-0 rounded-chip outline-none focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default',
              onSeek && 'cursor-pointer touch-none'
            )}
            onKeyDown={onKeyDown}
            onPointerDown={event => {
              if (!onSeek || event.button !== 0) return;
              dragging.current = true;
              event.currentTarget.setPointerCapture(event.pointerId);
              seekTo(event.clientX);
            }}
            onPointerMove={event => {
              if (dragging.current) seekTo(event.clientX);
            }}
            onPointerUp={() => {
              dragging.current = false;
            }}
            ref={trackRef}
            role='slider'
            tabIndex={0}
          >
            <WaveformBars
              bars={bars}
              gaps={gaps}
              highlight={highlight && [highlight[0] / total, highlight[1] / total]}
              progress={fraction}
            />
          </div>
          {marksPlacement === 'inline' && chips && chips.length > 0 ? (
            <div aria-hidden className='pointer-events-none absolute inset-0'>
              {chips}
            </div>
          ) : null}
          {children}
        </div>
        {marksPlacement === 'below' && chips && chips.length > 0 && (
          <div
            aria-hidden
            className='relative h-6 transition-[margin] duration-release ease-standard group-has-[[data-slot=waveform-region-action]]/waveform:mt-5'
          >
            {chips}
          </div>
        )}
      </div>
    </DurationContext.Provider>
  );
});

export interface WaveformRegionProps extends Omit<
  React.ComponentPropsWithoutRef<'button'>,
  'aria-label'
> {
  /** Start of the stretch, in seconds. */
  start: number;
  /** End of the stretch, in seconds. */
  end: number;
  /** What the region is, for screen readers, like "Marta's comment on verse 22". */
  label: string;
  /** Outlined in the ink, and drawn over the regions it overlaps. */
  selected?: boolean;
  /** A handled comment: dashed and unfilled. */
  resolved?: boolean;
  /** A comment being recorded over this stretch: outlined in the comment amber. */
  recording?: boolean;
  /**
   * The row its bracket sits in above the bars, counting up from 0. Give overlapping regions
   * different lanes, and give the `Waveform` enough `lanes` to hold them.
   */
  lane?: number;
  /** Starts a bracket above the region that runs to its end, like the reviewer's avatar. */
  badge?: React.ReactNode;
  /** Centered on the region's bottom edge, like a play button for the selected comment. */
  action?: React.ReactNode;
}

/**
 * A stretch of the take, like the range a comment covers: a lighter block behind the bars, with an
 * optional bracket above. Place inside a `Waveform`.
 */
export const WaveformRegion = React.forwardRef<HTMLButtonElement, WaveformRegionProps>(
  function WaveformRegion(
    {
      start,
      end,
      label,
      selected = false,
      resolved = false,
      recording = false,
      lane = 0,
      badge,
      action,
      className,
      ...props
    },
    ref
  ) {
    const total = React.useContext(DurationContext) || 1;
    const state = recording ? 'recording' : selected ? 'selected' : resolved ? 'resolved' : 'open';
    return (
      <div
        className={cn('pointer-events-none absolute inset-y-0', selected && 'z-10')}
        data-slot='waveform-region'
        data-state={state}
        style={{
          insetInlineStart: pct(start / total),
          width: `max(14px, ${pct((end - start) / total)})`,
        }}
      >
        <button
          aria-label={label}
          aria-pressed={selected}
          className={cn(
            'pointer-events-auto absolute inset-0 cursor-pointer rounded-[var(--radius-scale-sm)] transition-[background-color,border-color] duration-release ease-standard outline-none focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-1 focus-visible:ring-offset-bg-default',
            state === 'open' && 'bg-fg-primary/12 hover:bg-fg-primary/24',
            state === 'selected' && 'border-2 border-fg-primary bg-fg-primary/12',
            state === 'recording' && 'border-2 border-accent-comment',
            state === 'resolved' &&
              'border-[1.5px] border-dashed border-border-rim hover:border-fg-secondary',
            className
          )}
          ref={ref}
          type='button'
          {...props}
        />
        {badge != null && (
          <span
            className={cn(
              'absolute inset-x-0 flex items-center gap-1 text-fg-primary',
              state === 'resolved' && 'opacity-(--opacity-disabled)'
            )}
            data-slot='waveform-region-bracket'
            style={{ bottom: `calc(100% + ${8 + lane * LANE}px)` }}
          >
            <span
              className={cn(
                'flex shrink-0 rounded-full',
                selected && 'ring-2 ring-fg-primary ring-offset-2 ring-offset-bg-default'
              )}
            >
              {badge}
            </span>
            <span className='relative h-0.5 min-w-2 flex-1 rounded-full bg-current after:absolute after:end-0 after:top-1/2 after:h-3 after:w-0.5 after:-translate-y-1/2 after:rounded-full after:bg-current' />
          </span>
        )}
        {action != null && (
          <div
            className='absolute inset-x-0 top-full flex -translate-y-1/2 justify-center [&>*]:pointer-events-auto'
            data-slot='waveform-region-action'
          >
            {action}
          </div>
        )}
      </div>
    );
  }
);
