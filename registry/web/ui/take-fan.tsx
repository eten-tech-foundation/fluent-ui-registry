'use client';

import { ArrowUUpLeftIcon, CheckIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { prefersReducedMotion } from '@/registry/web/lib/motion';
import { Avatar } from '@/registry/web/ui/avatar';
import { formatTime, WaveformBars } from '@/registry/web/ui/waveform';

const TILE_W = 80;
const SCALES = [1, 0.825, 0.7125, 0.6125, 0.5375];
/** How far each step out peeks past the one in front of it. */
const PEEKS = [43, 29, 20, 12];
/** How long a deleted take can be undone, as on Fluent Mobile. */
export const TAKE_UNDO_MS = 5000;

/** Where a tile sits `steps` from the front take: its center's offset in px, and its scale. */
export function fanPlacement(steps: number) {
  const away = Math.abs(steps);
  if (away === 0) return { x: 0, scale: 1, visible: true };
  let edge = TILE_W / 2;
  let center = 0;
  for (let i = 1; i <= away; i += 1) {
    const width = TILE_W * (SCALES[i] ?? SCALES[SCALES.length - 1]);
    edge += PEEKS[i - 1] ?? 0;
    center = edge - width / 2;
  }
  return {
    x: Math.sign(steps) * center,
    scale: SCALES[away] ?? SCALES[SCALES.length - 1],
    visible: away < SCALES.length,
  };
}

/** A strip that runs down from full to empty over the undo window. With reduced motion it stays full. */
function UndoTimer({ ms, className }: { ms: number; className?: string }) {
  const [running, setRunning] = React.useState(false);
  React.useEffect(() => {
    if (prefersReducedMotion()) return;
    const frame = requestAnimationFrame(() => setRunning(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <span
      aria-hidden
      className={cn('absolute h-[3px] overflow-hidden rounded-full', className)}
      data-slot='take-undo-timer'
    >
      <span
        className='block h-full bg-fg-primary transition-[width] ease-linear'
        style={{ width: running ? 0 : '100%', transitionDuration: `${ms}ms` }}
      />
    </span>
  );
}

export interface FanTake {
  id: string;
  takeNumber: number;
  official?: boolean;
  /** The chapter's picked take, which may not be the one in front. */
  selected?: boolean;
  /** The take being recorded now: in front with a red edge. */
  recording?: boolean;
  /** The take being recorded, paused: still in front and not saved yet. */
  paused?: boolean;
  /** The dashed slot where the next take lands. */
  placeholder?: boolean;
  /** Deleted, with the undo window still open. Tapping it undoes. */
  deleted?: boolean;
  /** A passage take over this verse: its verses, like "v. 22–25". */
  passage?: string;
  /**
   * Someone else's take, by their name: their face sits on the tile, and it's listen only, so it
   * can't be deleted. Leave it out for your own takes.
   */
  owner?: string;
}

export interface TakeFanProps extends Omit<React.ComponentPropsWithoutRef<'div'>, 'onSelect'> {
  /** In order, oldest first. */
  takes: readonly FanTake[];
  /** The take in front. The rest step back either side of it. */
  frontId: string | null;
  /** Brings a take to the front. A deleted take's tap is its undo. */
  onSelect: (id: string) => void;
  /** Delete or Backspace on a take. Omit to turn deleting off, like during a take. */
  onDelete?: (id: string) => void;
  /** A tile's name. Defaults to "Take 3, official, selected", with ". Undo" once deleted. */
  takeLabel?: (take: FanTake) => string;
}

function describeTake(take: FanTake) {
  const status = take.recording
    ? 'recording'
    : take.paused
      ? 'paused'
      : take.deleted
        ? 'deleted'
        : [take.official && 'official', take.selected && 'selected'].filter(Boolean).join(', ');
  const kind = take.passage
    ? `passage take ${take.takeNumber}, ${take.passage}`
    : `take ${take.takeNumber}`;
  const name = take.owner
    ? `${take.owner}’s ${kind}`
    : kind.charAt(0).toUpperCase() + kind.slice(1);
  return `${name}${status ? `, ${status}` : ''}${take.deleted ? '. Undo' : ''}`;
}

/**
 * A verse's takes as a fanned stack, like Fluent Mobile's recorder: the front take full size, the
 * rest smaller either side, the official one blue. Tap a take to bring it to the front. On the phone
 * a take is deleted by dragging it to a bin; here it's the Delete key. Other people's takes can sit
 * on the same fan, after yours, each with its owner's face: they play, but never delete.
 */
export const TakeFan = React.forwardRef<HTMLDivElement, TakeFanProps>(function TakeFan(
  { takes, frontId, onSelect, onDelete, takeLabel = describeTake, className, ...props },
  ref
) {
  const front = Math.max(
    0,
    takes.findIndex(take => take.id === frontId)
  );
  return (
    <div
      className={cn('relative h-20 [--fan-dir:1] rtl:[--fan-dir:-1]', className)}
      data-slot='take-fan'
      ref={ref}
      {...props}
    >
      {takes.map((take, i) => (
        <TakeTile
          key={take.placeholder ? 'placeholder' : take.id}
          front={i === front}
          label={takeLabel(take)}
          onDelete={
            onDelete &&
            !take.owner &&
            !take.recording &&
            !take.paused &&
            !take.placeholder &&
            !take.deleted
              ? () => onDelete(take.id)
              : undefined
          }
          onSelect={() => onSelect(take.id)}
          steps={i - front}
          take={take}
        />
      ))}
    </div>
  );
});

function TakeTile({
  take,
  label,
  steps,
  front,
  onSelect,
  onDelete,
}: {
  take: FanTake;
  label: string;
  steps: number;
  front: boolean;
  onSelect: () => void;
  onDelete?: () => void;
}) {
  const { x, scale, visible } = fanPlacement(steps);
  const official = take.official && !take.deleted;
  const inProgress = take.recording || take.paused;

  const className = cn(
    'absolute top-1 left-1/2 flex h-[72px] w-20 items-start rounded-[var(--radius-scale-sm)] border p-2 text-start transition-[transform,opacity,background-color,border-color] duration-release ease-standard motion-reduce:transition-none',
    front && 'border-2',
    take.placeholder
      ? 'border-dashed border-border-highlight bg-bg-default'
      : take.deleted
        ? 'border-dashed border-border-highlight bg-surface-sunken'
        : official
          ? 'border-accent-primary bg-accent-primary'
          : front
            ? 'bg-surface-highlight'
            : 'border-border-rim bg-surface-default',
    take.recording
      ? 'border-accent-record'
      : front && !official && !take.placeholder && !take.deleted && 'border-fg-secondary',
    !visible && 'pointer-events-none opacity-0'
  );
  const style: React.CSSProperties = {
    transform: `translateX(calc(-50% + var(--fan-dir) * ${x}px)) scale(${scale})`,
    zIndex: 10 - Math.abs(steps),
  };

  if (take.placeholder) {
    return (
      <div
        aria-hidden
        className={className}
        data-slot='take-tile'
        data-state='placeholder'
        style={style}
      >
        {front ? <span className='text-title text-fg-primary'>{take.takeNumber}</span> : null}
      </div>
    );
  }

  return (
    <button
      aria-current={front ? 'true' : undefined}
      aria-label={label}
      className={cn(
        className,
        'cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default disabled:cursor-default'
      )}
      data-slot='take-tile'
      data-state={
        take.recording ? 'recording' : take.deleted ? 'deleted' : official ? 'official' : undefined
      }
      disabled={inProgress}
      onClick={onSelect}
      onKeyDown={event => {
        if (onDelete && (event.key === 'Delete' || event.key === 'Backspace')) {
          event.preventDefault();
          onDelete();
        }
      }}
      style={style}
      tabIndex={visible ? undefined : -1}
      type='button'
    >
      <span
        className={cn(
          'text-title tabular-nums',
          take.deleted
            ? 'text-fg-secondary opacity-(--opacity-disabled)'
            : official
              ? 'text-fg-on-accent'
              : front
                ? 'text-fg-primary'
                : 'text-fg-secondary'
        )}
      >
        {take.takeNumber}
      </span>
      {take.owner ? (
        <Avatar
          aria-hidden
          className='absolute end-1 top-1'
          name={take.owner}
          ring={official ? 'none' : 'gap'}
          size={20}
        />
      ) : null}
      {official ? (
        <span className='absolute end-1 bottom-1 grid size-5 place-items-center rounded-full bg-fg-on-accent text-accent-primary'>
          <CheckIcon aria-hidden className='size-3' weight='bold' />
        </span>
      ) : null}
      {take.deleted ? (
        <>
          <span className='absolute end-0 bottom-1 grid size-7 place-items-center rounded-full bg-surface-inverse text-fg-on-inverse'>
            <ArrowUUpLeftIcon aria-hidden className='size-3.5' weight='bold' />
          </span>
          <UndoTimer className='inset-x-2 bottom-0.5 bg-border-highlight' ms={TAKE_UNDO_MS} />
        </>
      ) : null}
    </button>
  );
}

export interface OfficialToggleProps extends Omit<
  React.ComponentPropsWithoutRef<'button'>,
  'aria-label'
> {
  official: boolean;
  /** Like "Make Take 3 official", or "Take 3 is the official take" once it is. */
  label: string;
}

/**
 * Marks a take official. It's one-way: another take can take it over, but nothing un-marks it, so
 * it's a button, not a checkbox. On the official card it fills and shows a check.
 */
export const OfficialToggle = React.forwardRef<HTMLButtonElement, OfficialToggleProps>(
  function OfficialToggle({ official, label, className, ...props }, ref) {
    return (
      <button
        aria-label={label}
        className={cn(
          'relative grid size-[30px] shrink-0 cursor-pointer place-items-center rounded-full border-2 border-fg-secondary outline-none before:absolute before:-inset-[9px] focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default disabled:cursor-default',
          official && 'border-fg-on-accent bg-fg-on-accent text-accent-primary',
          className
        )}
        data-slot='official-toggle'
        data-state={official ? 'on' : 'off'}
        disabled={official}
        ref={ref}
        type='button'
        {...props}
      >
        {official ? <CheckIcon aria-hidden className='size-5' weight='bold' /> : null}
      </button>
    );
  }
);

export interface TakeCardProps extends React.ComponentPropsWithoutRef<'div'> {
  /** Like "v. 23 · Take 3". */
  label: string;
  /** The verse its chip shows, at the start of the wave. */
  verse?: number | string;
  bars: readonly number[];
  /** Length in seconds. Leave it out before the take exists. */
  duration?: number;
  /** How much has played, 0–1. */
  progress?: number;
  /** A red edge while the take records. */
  recording?: boolean;
  official?: boolean;
  /** Marks the take official. Leave it out while recording or before the first take. */
  onMakeOfficial?: () => void;
  /** The take is deleted: the card offers Undo, with the window running down. */
  onUndo?: () => void;
  /** Why recording is off here, or what the take in progress waits on, in place of the label. */
  blockedReason?: string;
  /** The official toggle's name. Defaults to "Make v. 23 · Take 3 official". */
  officialLabel?: string;
  /** The Undo button's name. Defaults to "Undo deleting v. 23 · Take 3". */
  undoLabel?: string;
  /** Someone else's take, by their name: their face starts the caption. Leave out for your own. */
  owner?: string;
}

/**
 * The front take under the fan: its wave, name, length, and official toggle. A sunken well, so the
 * wave keeps its contrast. Red-edged while recording, blue once official.
 */
export const TakeCard = React.forwardRef<HTMLDivElement, TakeCardProps>(function TakeCard(
  {
    label,
    verse,
    bars,
    duration,
    progress = 0,
    recording = false,
    official = false,
    onMakeOfficial,
    onUndo,
    blockedReason,
    officialLabel = official ? `${label} is the official take` : `Make ${label} official`,
    undoLabel = `Undo deleting ${label}`,
    owner,
    className,
    ...props
  },
  ref
) {
  const undoing = onUndo !== undefined;
  return (
    <div
      className={cn(
        'relative flex flex-col gap-4 rounded-[var(--radius-scale-sm)] border px-6 pt-4 pb-4 transition-colors duration-release ease-standard',
        undoing
          ? 'border-dashed border-border-highlight bg-surface-sunken'
          : official
            ? 'border-accent-primary bg-accent-primary'
            : 'border-border-rim bg-surface-sunken',
        recording && 'border-accent-record',
        className
      )}
      data-slot='take-card'
      data-state={undoing ? 'deleted' : recording ? 'recording' : official ? 'official' : undefined}
      ref={ref}
      {...props}
    >
      <div className={cn('flex h-13 items-center gap-3', undoing && 'invisible')}>
        {verse !== undefined ? (
          <span className='grid h-6 min-w-6 shrink-0 place-items-center rounded-[var(--radius-scale-sm)] bg-surface-inverse px-1 text-label text-fg-on-inverse tabular-nums'>
            {verse}
          </span>
        ) : null}
        <WaveformBars
          bars={bars}
          className={cn(
            'min-w-0 flex-1',
            // On the blue card the page's inks go dark: played bars take the on-accent ink, and
            // unplayed bars a faint wash of it.
            official &&
              !undoing &&
              '[--sys-fg-inactive:color-mix(in_oklch,var(--sys-fg-on-accent)_var(--alpha-40),transparent)] [--sys-fg-primary:var(--sys-fg-on-accent)]'
          )}
          progress={recording ? 1 : progress}
        />
      </div>
      <div className={cn('flex min-h-[30px] items-center gap-3', undoing && 'invisible')}>
        {owner ? <Avatar aria-hidden name={owner} size={30} /> : null}
        <span
          aria-live={blockedReason ? 'polite' : undefined}
          className={cn(
            'min-w-0 flex-1 truncate text-label text-fg-primary',
            official && 'text-fg-on-accent'
          )}
        >
          {blockedReason ?? label}
        </span>
        {duration !== undefined ? (
          <span
            className={cn(
              'text-meta text-fg-secondary tabular-nums',
              official && 'text-fg-on-accent'
            )}
          >
            {formatTime(duration)}
          </span>
        ) : null}
        {onMakeOfficial ? (
          <OfficialToggle label={officialLabel} official={official} onClick={onMakeOfficial} />
        ) : null}
      </div>
      {undoing ? (
        <div className='absolute inset-0 flex flex-col items-center justify-center gap-2 pb-3'>
          <button
            aria-label={undoLabel}
            className='grid size-14 cursor-pointer place-items-center rounded-full bg-surface-inverse text-fg-on-inverse outline-none focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default active:opacity-(--opacity-disabled)'
            onClick={onUndo}
            type='button'
          >
            <ArrowUUpLeftIcon aria-hidden className='size-6' weight='bold' />
          </button>
          <span className='truncate text-label text-fg-secondary line-through'>{label}</span>
          <UndoTimer className='inset-x-5 bottom-3 bg-border-rim' ms={TAKE_UNDO_MS} />
        </div>
      ) : null}
    </div>
  );
});
