'use client';

import * as React from 'react';

import { RecordingsPlayer } from '@/registry/web/ui/recordings-player';
import { toast } from '@/registry/web/ui/toaster';

import { passage } from './stage-data';

/** About eight seconds a verse, in this prototype. */
const SECONDS = 8;
/** One bar a quarter second. */
const PER_SECOND = 4;

/** A made-up recording shape, the same on every render. */
function levels(seed: number, count: number): number[] {
  let hash = seed * 2654435761;
  return Array.from({ length: count }, (_, i) => {
    hash = (hash * 1103515245 + 12345) >>> 0;
    const swell = Math.sqrt(Math.sin((Math.PI * (i + 0.5)) / count));
    return Math.max(0.12, (0.3 + ((hash % 1000) / 1000) * 0.7) * swell);
  });
}

/** The passage's take: each verse's own swell, end to end. */
const passageBars = passage.verses.flatMap(verse => levels(verse, SECONDS * PER_SECOND));
const verseMarks = passage.verses.map((verse, i) => ({ at: i * SECONDS, label: String(verse) }));
/** A verse take in a conflict runs about six seconds. */
const TAKE_SECONDS = 6;

/** A clock standing in for the take, since there's no audio behind it. */
function useClock(length: number, from = 0) {
  const [playing, setPlaying] = React.useState(false);
  const [elapsed, setElapsed] = React.useState(from);
  React.useEffect(() => {
    if (!playing) return;
    const started = performance.now() - elapsed * 1000;
    const id = window.setInterval(() => {
      const next = (performance.now() - started) / 1000;
      if (next >= length) {
        setElapsed(from);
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
 * The registry's Recordings player, docked in the corner of the text column on every stage, with a
 * clock standing in for the audio. Small, it names the verse and plays it. Expanded, it steps verse
 * by verse; in a conflict it adds the take row, where a project manager can keep one.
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
  const [take, setTake] = React.useState(1);
  const [kept, setKept] = React.useState<number | null>(null);
  const conflict = takes > 1 && kept === null;
  const length = conflict ? TAKE_SECONDS : SECONDS * passage.verses.length;
  // The clock is where playback is in the passage's take, opening on the verse asked for.
  const clock = useClock(
    length,
    conflict ? 0 : Math.max(0, passage.verses.indexOf(verse)) * SECONDS
  );
  const position = Math.min(length, clock.elapsed);
  const at = Math.min(passage.verses.length - 1, Math.floor(position / SECONDS));
  const current = conflict ? verse : (passage.verses[at] ?? verse);
  React.useEffect(() => {
    if (clock.playing) onVerse?.(current);
  }, [clock.playing, current, onVerse]);

  const seek = (to: number) => clock.setElapsed(Math.max(0, Math.min(length, to)));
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

  // Small, the player shows the verse playing: its own wave and how far into it.
  const verseBars = conflict ? levels(verse * 10 + take, 40) : levels(current, 40);
  const verseAt = conflict ? position : position - at * SECONDS;

  return (
    <RecordingsPlayer
      bars={expanded ? (conflict ? levels(verse * 10 + take, 90) : passageBars) : verseBars}
      className='pointer-events-auto'
      detail={conflict ? 'Ana R. · verse take' : `Audio draft ${kept ?? 2} · Ana R.`}
      duration={expanded ? length : conflict ? TAKE_SECONDS : SECONDS}
      expanded={expanded}
      marks={expanded ? (conflict ? [{ at: 0, label: String(verse) }] : verseMarks) : undefined}
      playing={clock.playing}
      position={expanded ? position : verseAt}
      takes={
        conflict
          ? {
              count: takes,
              current: take,
              label: `${takes} takes for verse ${verse}`,
              onCurrentChange: setTake,
              onKeep: canKeep ? keep : undefined,
            }
          : undefined
      }
      title={conflict ? `Verse ${verse} · take ${take}` : `Verse ${current}`}
      onExpandedChange={onExpandedChange}
      onNext={
        !conflict && at < passage.verses.length - 1 ? () => seek((at + 1) * SECONDS) : undefined
      }
      onPlayingChange={clock.setPlaying}
      onPrevious={!conflict && at > 0 ? () => seek((at - 1) * SECONDS) : undefined}
      onSeek={expanded ? seek : undefined}
    />
  );
}
