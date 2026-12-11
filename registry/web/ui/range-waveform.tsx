'use client';

import { ArrowsHorizontalIcon, LockSimpleIcon, PauseIcon, PlayIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { Avatar } from '@/registry/web/ui/avatar';
import { IconButton, ProgressRing } from '@/registry/web/ui/icon-button';
import { formatTime } from '@/registry/web/ui/waveform';

/** 12px of waveform per second of the take. */
export const PX_PER_SECOND = 12;
const BAR_SLOT = 6;
/** One bar every half second. */
export const BARS_PER_SECOND = PX_PER_SECOND / BAR_SLOT;
/** A range is 3 to 30 seconds long. */
export const MIN_RANGE = 3;
export const MAX_RANGE = 30;
const ROW = 68;
const BAR_MIN = 4;
const BAR_MAX = 52;
const MARKER = 28;
const MARKER_LANE = 32;
const TOP_ROOM = 12;
const MARKER_TO_WAVE = 2;
const HEAD = 10;
/** Playing the range, the playhead reaches this far past the window's top and bottom. */
const OVERHANG = 8;
/** A press this close to the window's edge resizes the range instead of moving it. */
const EDGE_GRAB = 20;
/** The play knob: a 48px button in a 3px ring of the page color. */
const KNOB = 54;
const RING = 56;
const UNMEASURED_WIDTH = 480;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export interface ReviewRange {
  /** Seconds into the take. */
  start: number;
  end: number;
}

export interface RangeComment extends ReviewRange {
  id: string;
  /** Who left it. Their face sits on its marker. */
  author: string;
}

export type RangeWaveformMode = 'idle' | 'playingRange' | 'playing' | 'recording';

/** Keeps a range 3–30 seconds long and inside the take. */
export function clampRange(start: number, end: number, duration: number): ReviewRange {
  const length = clamp(end - start, Math.min(MIN_RANGE, duration), Math.min(MAX_RANGE, duration));
  const s = clamp(start, 0, Math.max(0, duration - length));
  return { start: s, end: s + length };
}

/**
 * Overlapping ranges stack in lanes, lane 0 nearest the waveform. The selected one rises to lane 1
 * or above.
 */
export function markerLanes(
  comments: readonly RangeComment[],
  selectedId?: string | null
): Map<string, number> {
  const lanes = new Map<string, number>();
  const ends: number[] = [];
  for (const c of [...comments].sort((a, b) => a.start - b.start)) {
    let lane = c.id === selectedId ? 1 : 0;
    while (lane < ends.length && ends[lane] > c.start) lane++;
    while (ends.length <= lane) ends.push(-1);
    ends[lane] = c.end;
    lanes.set(c.id, lane);
  }
  return lanes;
}

/** One lane with no markers, two once there are any, and more as ranges overlap. */
export function laneCount(lanes: ReadonlyMap<string, number>): number {
  return Math.max(lanes.size > 0 ? 2 : 1, ...[...lanes.values()].map(lane => lane + 1));
}

export interface RangeWindowProps extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * `idle` is a 2px ink outline. `adjusting` is 3px, while resizing or held at a limit.
   * `recording` is 3px comment amber, locked until the comment saves.
   */
  state?: 'idle' | 'adjusting' | 'recording';
}

/** The fixed selection over the scrolling waveform: what's inside is what a comment is about. */
export const RangeWindow = React.forwardRef<HTMLDivElement, RangeWindowProps>(function RangeWindow(
  { state = 'idle', className, ...props },
  ref
) {
  return (
    <div
      className={cn(
        'pointer-events-none rounded-[var(--radius-scale-md)] border-fg-primary',
        state === 'idle' ? 'border-2' : 'border-[3px]',
        state === 'recording' && 'border-accent-comment',
        className
      )}
      data-slot='range-window'
      data-state={state}
      ref={ref}
      {...props}
    />
  );
});

/** The faint wash behind the waveform where a saved comment sits. */
export const RangeBand = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<'div'> & { selected?: boolean }
>(function RangeBand({ selected = false, className, ...props }, ref) {
  return (
    <div
      className={cn(
        'pointer-events-none rounded-[var(--radius-scale-md)] transition-colors duration-release ease-standard',
        selected ? 'bg-fg-primary/16' : 'bg-fg-primary/8',
        className
      )}
      data-slot='range-band'
      ref={ref}
      {...props}
    />
  );
});

export interface RangeMarkerProps extends Omit<
  React.ComponentPropsWithoutRef<'button'>,
  'aria-label'
> {
  author: string;
  /** Like "Naomi's comment, 0:36 to 0:46". */
  label: string;
  selected?: boolean;
}

/**
 * A saved comment's range above the waveform: the author's face at its start, a line to its end,
 * and an end tick. Darker when selected.
 */
export const RangeMarker = React.forwardRef<HTMLButtonElement, RangeMarkerProps>(
  function RangeMarker({ author, label, selected = false, className, ...props }, ref) {
    const ink = selected ? 'bg-fg-primary' : 'bg-fg-secondary';
    return (
      <button
        aria-label={label}
        aria-pressed={selected}
        className={cn(
          'relative flex h-7 min-w-7 cursor-pointer items-center outline-none before:absolute before:inset-x-0 before:-inset-y-2.5 focus-visible:ring-2 focus-visible:ring-tone-ink disabled:cursor-default',
          className
        )}
        data-slot='range-marker'
        data-state={selected ? 'selected' : undefined}
        ref={ref}
        type='button'
        {...props}
      >
        <Avatar
          className='z-1 -me-3.5'
          name={author}
          ring={selected ? 'selected' : 'gap'}
          size={MARKER}
        />
        <span className='relative flex flex-1 items-center self-stretch'>
          <span className={cn('h-0.5 w-full rounded-full', ink)} />
          <span className={cn('absolute end-0 h-3 w-0.5 rounded-full', ink)} />
        </span>
      </button>
    );
  }
);

export interface RangeChipProps extends React.ComponentPropsWithoutRef<'div'> {
  /** `limit` shows the length at its shortest or longest. `locked` shows start to end while a comment records. */
  kind: 'limit' | 'locked';
}

/** The readout pinned under the range, like "30s" or "0:36 – 0:46". */
export const RangeChip = React.forwardRef<HTMLDivElement, RangeChipProps>(function RangeChip(
  { kind, className, children, ...props },
  ref
) {
  return (
    <div
      aria-live='polite'
      className={cn(
        'inline-flex h-7 items-center gap-1 rounded-full border-2 bg-bg-default px-2 text-meta whitespace-nowrap text-fg-primary',
        kind === 'locked' ? 'border-accent-comment' : 'border-fg-primary',
        className
      )}
      data-slot='range-chip'
      ref={ref}
      {...props}
    >
      {kind === 'limit' ? (
        <ArrowsHorizontalIcon aria-hidden className='size-3.5' />
      ) : (
        <LockSimpleIcon aria-hidden className='size-3.5 text-accent-comment' weight='fill' />
      )}
      {children}
    </div>
  );
});

/** Where playback is: a 2px ink line with a 10px head. */
export const Playhead = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<'div'> & { height?: number }
>(function Playhead({ height = ROW, className, ...props }, ref) {
  return (
    <div
      className={cn('pointer-events-none flex w-2.5 flex-col items-center', className)}
      data-slot='playhead'
      ref={ref}
      {...props}
    >
      <span className='-mb-[5px] size-2.5 rounded-full bg-fg-primary' />
      <span className='w-0.5 bg-fg-primary' style={{ height }} />
    </div>
  );
});

function useWidth(element: HTMLElement | null) {
  const [width, setWidth] = React.useState(0);
  React.useLayoutEffect(() => {
    if (!element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);
  return width;
}

export interface RangeWaveformProps extends React.ComponentPropsWithoutRef<'div'> {
  /** The take's loudness, 0–1, two values per second. */
  levels: readonly number[];
  /** The take's length, in seconds. */
  duration: number;
  range: ReviewRange;
  onRangeChange: (range: ReviewRange) => void;
  /**
   * `idle`: drag to move the range, or drag an edge of the window to resize it.
   * `playingRange`: a playhead runs through the window and the knob pauses.
   * `playing`: the take plays on from the range, and the waveform scrolls under a centered playhead.
   * `recording`: the window locks in comment amber and the waveform outside it dims.
   */
  mode?: RangeWaveformMode;
  /** Seconds into the take, while playing. */
  playhead?: number;
  /** Saved comments: a band behind the waveform and a marker above it. */
  comments?: readonly RangeComment[];
  selectedId?: string | null;
  onSelectComment?: (id: string) => void;
  /** The play knob under the window. It pauses while the range plays. */
  onPlay?: () => void;
  /** The slider's name for screen readers. */
  label?: string;
  /** How to work the slider from a keyboard, read after its name. */
  hint?: string;
  /** Read out with the range. Defaults to "0:10 to 0:17 of 0:52". */
  valueText?: (range: ReviewRange, duration: number) => string;
  /** A marker's name. Defaults to "Naomi's comment, 0:12 to 0:19". */
  commentLabel?: (comment: RangeComment) => string;
  playLabel?: string;
  pauseLabel?: string;
  /** The knob's progress ring while the range plays, read with the percent. */
  playedLabel?: string;
}

/**
 * Range Review's waveform, from Fluent Mobile: the official take scrolling under a fixed window,
 * with saved comments as bands and markers, the play knob, and the range chip. Time runs left to
 * right in every language.
 */
export const RangeWaveform = React.forwardRef<HTMLDivElement, RangeWaveformProps>(
  function RangeWaveform(
    {
      levels,
      duration,
      range,
      onRangeChange,
      mode = 'idle',
      playhead,
      comments = [],
      selectedId = null,
      onSelectComment,
      onPlay,
      label = 'Range',
      hint = 'Arrow keys move the range. Hold Shift to make it longer or shorter.',
      valueText = (r, total) =>
        `${formatTime(r.start)} to ${formatTime(r.end)} of ${formatTime(total)}`,
      commentLabel = c => `${c.author}'s comment, ${formatTime(c.start)} to ${formatTime(c.end)}`,
      playLabel = 'Play the range',
      pauseLabel = 'Pause',
      playedLabel = 'Range played',
      className,
      ...props
    },
    ref
  ) {
    const [frame, setFrame] = React.useState<HTMLDivElement | null>(null);
    const setRefs = React.useCallback(
      (node: HTMLDivElement | null) => {
        setFrame(node);
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      },
      [ref]
    );
    const width = useWidth(frame) || UNMEASURED_WIDTH;
    const hintId = React.useId();
    const drag = React.useRef<{
      kind: 'scroll' | 'start' | 'end';
      x: number;
      range: ReviewRange;
    } | null>(null);
    const [dragging, setDragging] = React.useState(false);
    const [resizing, setResizing] = React.useState(false);
    const [atLimit, setAtLimit] = React.useState(false);
    const endDrag = () => {
      drag.current = null;
      setDragging(false);
      setResizing(false);
      setAtLimit(false);
    };

    const editable = mode === 'idle';
    const recording = mode === 'recording';
    const playing = mode === 'playing' && playhead !== undefined;
    const playingRange = mode === 'playingRange' && playhead !== undefined;
    const length = range.end - range.start;
    const center = width / 2;
    const origin = playing
      ? center - playhead * PX_PER_SECOND
      : center - (range.start + length / 2) * PX_PER_SECOND;
    const litEnd = playing || playingRange ? playhead : range.end;
    const lanes = markerLanes(comments, selectedId);
    const waveTop = TOP_ROOM + MARKER + MARKER_TO_WAVE + (laneCount(lanes) - 1) * MARKER_LANE;
    const motion = dragging
      ? 'none'
      : `transform var(--duration-release) ${playing ? 'linear' : 'var(--easing-standard)'}`;

    const move = (by: number) =>
      onRangeChange(clampRange(range.start + by, range.end + by, duration));
    const resize = (by: number) => onRangeChange(clampRange(range.start, range.end + by, duration));

    const chip = recording
      ? { kind: 'locked' as const, text: `${formatTime(range.start)} – ${formatTime(range.end)}` }
      : atLimit
        ? { kind: 'limit' as const, text: `${Math.round(length)}s` }
        : null;

    return (
      <div
        className={cn('relative touch-pan-y overflow-hidden select-none', className)}
        data-slot='range-waveform'
        data-state={mode}
        dir='ltr'
        onPointerCancel={endDrag}
        onPointerDown={event => {
          if (!editable || event.button !== 0) return;
          if ((event.target as Element).closest('button')) return;
          const x = event.clientX - event.currentTarget.getBoundingClientRect().left;
          const half = (length * PX_PER_SECOND) / 2;
          const kind =
            Math.abs(x - (center - half)) <= EDGE_GRAB
              ? 'start'
              : Math.abs(x - (center + half)) <= EDGE_GRAB
                ? 'end'
                : 'scroll';
          event.currentTarget.setPointerCapture?.(event.pointerId);
          drag.current = { kind, x: event.clientX, range };
          setDragging(true);
          setResizing(kind !== 'scroll');
        }}
        onPointerMove={event => {
          const d = drag.current;
          if (!d) return;
          const dx = event.clientX - d.x;
          const was = d.range.end - d.range.start;
          if (d.kind === 'scroll') {
            const by = -dx / PX_PER_SECOND;
            onRangeChange(clampRange(d.range.start + by, d.range.end + by, duration));
            return;
          }
          // The window stays centered, so its edge follows the finger as the range grows both ways.
          const wanted = was + ((d.kind === 'end' ? 1 : -1) * dx * 2) / PX_PER_SECOND;
          setAtLimit(wanted <= MIN_RANGE || wanted >= MAX_RANGE);
          onRangeChange(
            d.kind === 'end'
              ? clampRange(d.range.start, d.range.start + wanted, duration)
              : clampRange(d.range.end - wanted, d.range.end, duration)
          );
        }}
        onPointerUp={endDrag}
        ref={setRefs}
        style={{ height: waveTop + ROW + RING / 2 }}
        {...props}
      >
        <span className='sr-only' id={hintId}>
          {hint}
        </span>
        <div
          aria-describedby={editable ? hintId : undefined}
          aria-disabled={!editable || undefined}
          aria-label={label}
          aria-valuemax={Math.round(duration)}
          aria-valuemin={0}
          aria-valuenow={Math.round(range.start)}
          aria-valuetext={valueText(range, duration)}
          className='absolute inset-x-0 rounded-[var(--radius-scale-md)] outline-none focus-visible:ring-2 focus-visible:ring-tone-ink'
          onKeyDown={event => {
            if (!editable) return;
            const forward = event.key === 'ArrowRight' || event.key === 'ArrowUp';
            const back = event.key === 'ArrowLeft' || event.key === 'ArrowDown';
            if (forward || back) {
              event.preventDefault();
              (event.shiftKey ? resize : move)(forward ? 1 : -1);
            } else if (event.key === 'Home' || event.key === 'End') {
              event.preventDefault();
              move(event.key === 'Home' ? -range.start : duration - range.end);
            }
          }}
          role='slider'
          style={{ top: waveTop, height: ROW }}
          tabIndex={0}
        />
        <div
          className='pointer-events-none absolute inset-y-0 start-0'
          data-slot='range-waveform-strip'
          style={{ transform: `translateX(${origin}px)`, transition: motion }}
        >
          {comments.map(c => (
            <RangeBand
              key={c.id}
              className='absolute'
              selected={c.id === selectedId}
              style={{
                top: waveTop,
                height: ROW,
                left: c.start * PX_PER_SECOND,
                width: (c.end - c.start) * PX_PER_SECOND,
              }}
            />
          ))}
          {levels.map((level, i) => {
            const t = i / BARS_PER_SECOND;
            const h = Math.round(BAR_MIN + clamp(level, 0, 1) * (BAR_MAX - BAR_MIN));
            const lit = t >= range.start && t < litEnd;
            const marked = comments.some(c => t >= c.start && t < c.end);
            const outside = t < range.start || t >= range.end;
            return (
              <span
                key={i}
                className={cn(
                  'absolute w-0.5 rounded-full',
                  lit ? 'bg-fg-primary' : marked ? 'bg-fg-secondary' : 'bg-fg-inactive',
                  recording && outside && 'opacity-32'
                )}
                style={{ left: i * BAR_SLOT, top: waveTop + (ROW - h) / 2, height: h }}
              />
            );
          })}
          {comments.map(c => (
            <RangeMarker
              key={c.id}
              author={c.author}
              className='pointer-events-auto absolute'
              disabled={!onSelectComment || !editable}
              label={commentLabel(c)}
              onClick={() => onSelectComment?.(c.id)}
              selected={c.id === selectedId}
              style={{
                top: waveTop - MARKER_TO_WAVE - MARKER - (lanes.get(c.id) ?? 0) * MARKER_LANE,
                left: c.start * PX_PER_SECOND,
                width: Math.max((c.end - c.start) * PX_PER_SECOND, MARKER),
              }}
            />
          ))}
          {(playing || playingRange) && playhead !== undefined ? (
            <Playhead
              className='absolute'
              height={ROW + (playingRange ? OVERHANG * 2 : 0)}
              style={{
                top: waveTop - HEAD / 2 - (playingRange ? OVERHANG : 0),
                left: playhead * PX_PER_SECOND - HEAD / 2,
              }}
            />
          ) : null}
        </div>
        {playing ? null : (
          <RangeWindow
            className='absolute'
            state={recording ? 'recording' : resizing || atLimit ? 'adjusting' : 'idle'}
            style={{
              top: waveTop,
              height: ROW,
              left: center - (length * PX_PER_SECOND) / 2,
              width: length * PX_PER_SECOND,
              transition: dragging ? 'none' : undefined,
            }}
          />
        )}
        {chip ? (
          <div
            className='pointer-events-none absolute inset-x-0 flex justify-center'
            style={{ top: waveTop + ROW - 14 }}
          >
            <RangeChip kind={chip.kind}>{chip.text}</RangeChip>
          </div>
        ) : playingRange && onPlay ? (
          <ProgressRing
            className='absolute rounded-full bg-bg-default'
            label={playedLabel}
            style={{ top: waveTop + ROW - RING / 2, left: center - RING / 2 }}
            value={(playhead - range.start) / Math.max(length, 0.001)}
          >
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
        ) : editable && onPlay ? (
          <span
            className='absolute grid place-items-center rounded-full border-[3px] border-bg-default'
            style={{
              top: waveTop + ROW - KNOB / 2,
              left: center - KNOB / 2,
              width: KNOB,
              height: KNOB,
            }}
          >
            <IconButton
              announceSelected={false}
              label={playLabel}
              onClick={onPlay}
              selected
              size='xl'
              variant='flat'
            >
              <PlayIcon weight='fill' />
            </IconButton>
          </span>
        ) : null}
      </div>
    );
  }
);
