'use client';

import * as React from 'react';

import { useProto } from '@/components/prototype/provider';
import { RecordingsPlayer } from '@/registry/web/ui/recordings-player';
import { toast } from '@/registry/web/ui/toaster';

import {
  CONFLICT_VERSE,
  levels,
  passageBars,
  passageLength,
  passageMarks,
  SECONDS,
  TAKE_SECONDS,
  takeAuthors,
  verses,
} from './data';

/**
 * A clock standing in for the audio, shared by the player and the text so each can move the
 * other. Nothing plays on the canvas, where frames stay still.
 */
function useClock(length: number, from = 0) {
  const { embed } = useProto();
  const [playing, setPlaying] = React.useState(false);
  const [position, setPosition] = React.useState(from);
  React.useEffect(() => {
    if (!playing || embed === 'canvas') return;
    const started = performance.now() - position * 1000;
    const id = window.setInterval(() => {
      const next = (performance.now() - started) / 1000;
      if (next >= length) {
        setPosition(0);
        setPlaying(false);
      } else setPosition(next);
    }, 100);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- restarts only on play, pause and length
  }, [playing, length, embed]);
  const seek = React.useCallback(
    (to: number) => setPosition(Math.max(0, Math.min(length, to))),
    [length]
  );
  return { playing, setPlaying, position: Math.min(length, position), seek };
}

/** Which verse a position in the passage falls in. */
function verseAt(position: number): number {
  const index = Math.min(verses.length - 1, Math.floor(position / SECONDS));
  return verses[index] ?? verses[0];
}

const indexOf = (verse: number) => Math.max(0, verses.indexOf(verse as (typeof verses)[number]));

export interface LabPlayerOptions {
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  /** How many people recorded the conflicting verse. One means no conflict. */
  takes: number;
  canKeep: boolean;
}

/**
 * One player for the whole page, so switching size or takes animates the same player instead of
 * drawing a new one. Returns the player and what the text needs to follow it.
 */
export function useLabPlayer({ expanded, onExpandedChange, takes, canKeep }: LabPlayerOptions) {
  const [take, setTake] = React.useState(1);
  const [kept, setKept] = React.useState<number | null>(null);
  // A new number of takes starts the conflict over.
  const [takesBefore, setTakesBefore] = React.useState(takes);
  if (takesBefore !== takes) {
    setTakesBefore(takes);
    setTake(1);
    setKept(null);
  }
  const conflict = takes > 1 && kept === null;
  const length = conflict ? TAKE_SECONDS : passageLength;
  const clock = useClock(length, SECONDS * 1.5);
  // Entering a conflict plays the verse's take from its start; settling it goes back to the verse.
  const { seek, setPlaying } = clock;
  const wasConflict = React.useRef(conflict);
  React.useEffect(() => {
    if (wasConflict.current === conflict) return;
    wasConflict.current = conflict;
    setPlaying(false);
    seek(conflict ? 0 : indexOf(CONFLICT_VERSE) * SECONDS);
  }, [conflict, seek, setPlaying]);

  const verse = conflict ? CONFLICT_VERSE : verseAt(clock.position);
  const index = indexOf(verse);

  const keep = () => {
    const picked = take;
    setKept(picked);
    toast(`Kept ${takeAuthors[picked - 1]}’s take for verse ${CONFLICT_VERSE}`, {
      action: { label: 'Undo', onClick: () => setKept(null) },
    });
  };

  const playFrom = (to: number) => {
    if (conflict) return;
    clock.seek(indexOf(to) * SECONDS);
    clock.setPlaying(true);
  };

  // Small, the player shows the verse playing: its own wave and how far into it.
  const into = conflict ? clock.position : clock.position - index * SECONDS;
  const verseBars = conflict
    ? levels(CONFLICT_VERSE * 10 + take, expanded ? 90 : 40)
    : levels(verse, 40);

  const player = (
    <RecordingsPlayer
      bars={expanded && !conflict ? passageBars : verseBars}
      className='pointer-events-auto'
      detail={
        conflict
          ? `${takeAuthors[take - 1]} · verse take`
          : `Audio draft ${kept ? 3 : 2} · ${kept ? takeAuthors[kept - 1] : 'Ana R.'}`
      }
      duration={expanded ? length : conflict ? TAKE_SECONDS : SECONDS}
      expanded={expanded}
      marks={
        expanded
          ? conflict
            ? [{ at: 0, label: String(CONFLICT_VERSE) }]
            : passageMarks
          : undefined
      }
      playing={clock.playing}
      position={expanded ? clock.position : into}
      takes={
        conflict
          ? {
              count: takes,
              current: take,
              label: `${takes} takes for verse ${CONFLICT_VERSE}`,
              onCurrentChange: next => {
                setTake(next);
                clock.seek(0);
              },
              onKeep: canKeep ? keep : undefined,
            }
          : undefined
      }
      title={conflict ? `Verse ${CONFLICT_VERSE} · take ${take}` : `Verse ${verse}`}
      onExpandedChange={onExpandedChange}
      onNext={
        !conflict && index < verses.length - 1 ? () => clock.seek((index + 1) * SECONDS) : undefined
      }
      onPlayingChange={clock.setPlaying}
      onPrevious={!conflict && index > 0 ? () => clock.seek((index - 1) * SECONDS) : undefined}
      onSeek={expanded ? clock.seek : undefined}
    />
  );

  return { player, verse, conflict, playing: clock.playing, playFrom };
}
