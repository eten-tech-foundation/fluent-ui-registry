'use client';

import {
  ArrowsInSimpleIcon,
  ArrowsOutSimpleIcon,
  PauseIcon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { ColorModeScope } from '@/registry/web/lib/scope';
import { Button } from '@/registry/web/ui/button';
import { IconButton } from '@/registry/web/ui/icon-button';
import { toast } from '@/registry/web/ui/toaster';
import { formatTime } from '@/registry/web/ui/waveform';

import { passage } from './stage-data';

/** About eight seconds a verse, in this prototype. */
const SECONDS = 8;
const BARS = 26;

function levels(seed: number, count: number): number[] {
  let hash = seed * 2654435761;
  return Array.from({ length: count }, () => {
    hash = (hash * 1103515245 + 12345) >>> 0;
    return 0.2 + ((hash % 1000) / 1000) * 0.8;
  });
}

function Bars({ seed, count, played }: { seed: number; count: number; played: number }) {
  return (
    <div aria-hidden className='flex h-6 flex-1 items-center gap-px'>
      {levels(seed, count).map((level, index) => (
        <span
          className={cn(
            'w-0.5 flex-1 rounded-full',
            index / count < played ? 'bg-fg-primary' : 'bg-fg-secondary'
          )}
          key={index}
          style={{ height: `${Math.round(level * 100)}%` }}
        />
      ))}
    </div>
  );
}

/** A clock standing in for the take, since there's no audio behind it. */
function useClock(length: number) {
  const [playing, setPlaying] = React.useState(false);
  const [elapsed, setElapsed] = React.useState(0);
  React.useEffect(() => {
    if (!playing) return;
    const started = performance.now() - elapsed * 1000;
    const id = window.setInterval(() => {
      const next = (performance.now() - started) / 1000;
      if (next >= length) {
        setElapsed(0);
        setPlaying(false);
      } else setElapsed(next);
    }, 100);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- restarts only on play and pause
  }, [playing, length]);
  return { playing, setPlaying, elapsed, setElapsed };
}

export interface StagePlayerProps {
  /** The verse it opens on. */
  verse: number;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Mobile has more than one take for the verse: names the conflict, and lets a PM keep one. */
  takes?: number;
  /** A project manager can keep one of the takes. */
  canKeep?: boolean;
  onVerse?: (verse: number) => void;
  /** A take was kept, or the keep undone. */
  onKept?: (take: number | null) => void;
}

/**
 * The recordings player, docked in the corner of the text column on every stage. Small, it names
 * the verse and plays it. Open, it steps verse by verse, or take by take when there's a conflict.
 */
export function StagePlayer({
  verse,
  expanded = false,
  onExpandedChange,
  takes = 1,
  canKeep,
  onVerse,
  onKept,
}: StagePlayerProps) {
  const length = SECONDS * passage.verses.length;
  const clock = useClock(length);
  const [take, setTake] = React.useState(1);
  const [kept, setKept] = React.useState<number | null>(null);
  const conflict = takes > 1 && kept === null;
  const at = Math.min(
    passage.verses.length - 1,
    Math.max(0, passage.verses.indexOf(verse) + Math.floor(clock.elapsed / SECONDS))
  );
  const current = conflict ? verse : (passage.verses[at] ?? verse);
  React.useEffect(() => {
    if (clock.playing) onVerse?.(current);
  }, [clock.playing, current, onVerse]);

  const play = (
    <Button
      aria-label={clock.playing ? 'Pause' : `Play verse ${current}`}
      className='size-14 shrink-0 rounded-box'
      size='lg'
      variant='tactile'
      onClick={() => clock.setPlaying(!clock.playing)}
    >
      {clock.playing ? <PauseIcon weight='fill' /> : <PlayIcon weight='fill' />}
    </Button>
  );

  const keep = () => {
    const picked = take;
    setKept(picked);
    onKept?.(picked);
    toast(`Kept take ${picked} for verse ${verse}`, {
      action: {
        label: 'Undo',
        onClick: () => {
          setKept(null);
          onKept?.(null);
        },
      },
    });
  };

  return (
    <ColorModeScope
      className='pointer-events-auto rounded-card bg-bg-default p-1 shadow-floating'
      mode='accent'
    >
      {expanded ? (
        <div className='flex w-[42rem] max-w-full items-stretch gap-1'>
          {play}
          {conflict ? (
            <IconButton
              className='size-14 rounded-box'
              disabled={take === 1}
              label='Previous take'
              variant='tactile'
              onClick={() => setTake(take - 1)}
            >
              <SkipBackIcon weight='fill' />
            </IconButton>
          ) : (
            <IconButton
              className='size-14 rounded-box'
              label='Previous verse'
              variant='tactile'
              onClick={() => clock.setElapsed(Math.max(0, (at - 1) * SECONDS))}
            >
              <SkipBackIcon weight='fill' />
            </IconButton>
          )}
          {conflict ? (
            <IconButton
              className='size-14 rounded-box'
              disabled={take === takes}
              label='Next take'
              variant='tactile'
              onClick={() => setTake(take + 1)}
            >
              <SkipForwardIcon weight='fill' />
            </IconButton>
          ) : (
            <IconButton
              className='size-14 rounded-box'
              label='Next verse'
              variant='tactile'
              onClick={() => clock.setElapsed(Math.min(length - 1, (at + 1) * SECONDS))}
            >
              <SkipForwardIcon weight='fill' />
            </IconButton>
          )}
          <div className='flex min-w-0 flex-1 flex-col justify-center gap-1.5 px-3'>
            <div className='flex items-center gap-2 text-body-sm'>
              <span className='text-label whitespace-nowrap'>Verse {current}</span>
              <span className='truncate text-meta text-fg-secondary'>
                {conflict ? `Take ${take} of ${takes}` : `Audio draft ${kept ?? 2} · Ana R.`}
              </span>
              <span className='ms-auto text-meta whitespace-nowrap tabular-nums'>
                {formatTime(clock.elapsed)} / {formatTime(length)}
              </span>
            </div>
            <div className='flex items-center gap-1.5'>
              {passage.verses.map((n, index) => (
                <React.Fragment key={n}>
                  <span
                    className={cn(
                      'rounded-full px-1.5 text-meta tabular-nums',
                      n === current ? 'bg-fg-primary text-bg-default' : 'bg-surface-highlight'
                    )}
                  >
                    {n}
                  </span>
                  <Bars
                    count={10}
                    played={index < at ? 1 : index === at ? (clock.elapsed % SECONDS) / SECONDS : 0}
                    seed={n}
                  />
                </React.Fragment>
              ))}
            </div>
          </div>
          {conflict && canKeep ? (
            <Button className='self-center' size='sm' variant='inverse' onClick={keep}>
              Keep this take
            </Button>
          ) : null}
          <IconButton
            className='self-start'
            label='Make the player small'
            size='sm'
            variant='ghost'
            onClick={() => onExpandedChange?.(false)}
          >
            <ArrowsInSimpleIcon />
          </IconButton>
        </div>
      ) : (
        <div className='flex w-64 items-stretch gap-1'>
          {play}
          <button
            aria-label='Open the player'
            className='flex min-w-0 flex-1 cursor-pointer flex-col justify-center gap-1 rounded-box px-3 text-start outline-none focus-visible:ring-2 focus-visible:ring-tone-ink'
            type='button'
            onClick={() => onExpandedChange?.(true)}
          >
            <span className='flex items-center gap-2'>
              <span className='text-label'>Verse {current}</span>
              <span className='ms-auto text-meta tabular-nums'>
                {conflict ? `${takes} takes` : formatTime(clock.elapsed % SECONDS || 4)}
              </span>
            </span>
            <span className='flex items-center gap-2'>
              <Bars count={BARS} played={(clock.elapsed % SECONDS) / SECONDS} seed={current} />
              <ArrowsOutSimpleIcon aria-hidden className='size-3.5 shrink-0 opacity-70' />
            </span>
          </button>
        </div>
      )}
    </ColorModeScope>
  );
}
