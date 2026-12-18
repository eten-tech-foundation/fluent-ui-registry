'use client';

import {
  CircleIcon,
  EjectIcon,
  PauseIcon,
  PencilSimpleIcon,
  PlayIcon,
  TextAlignLeftIcon,
  XIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { useProto } from '@/components/prototype/provider';
import { Avatar } from '@/registry/web/ui/avatar';
import { Button } from '@/registry/web/ui/button';
import { HardwarePanel } from '@/registry/web/ui/hardware-panel';
import { IconButton } from '@/registry/web/ui/icon-button';
import { Key } from '@/registry/web/ui/key';
import { NoteCard, NoteCardRecording, NoteCardWriting } from '@/registry/web/ui/note-card';
import {
  BARS_PER_SECOND,
  type RangeComment,
  RangeWaveform,
  type RangeWaveformMode,
  type ReviewRange,
  SCALED_ZONE_HEIGHT,
} from '@/registry/web/ui/range-waveform';
import { formatTime } from '@/registry/web/ui/waveform';
import { Word } from '@/registry/web/ui/word';

import { type OwnedTake, type SavedComment, script, speech, TAKE_SECONDS, verses } from './data';
import { useTicker } from './parts';

const levelsFor = (take: OwnedTake) =>
  speech(TAKE_SECONDS * BARS_PER_SECOND, Number(take.id.replace(/\D/g, '')) + take.owner.length);

type Comment = SavedComment & RangeComment;

const commentLabel = (c: RangeComment) =>
  `${c.author}’s comment, ${formatTime(c.start)} to ${formatTime(c.end)}`;

/** As on Fluent Mobile: the most the text gives up is the zone at 1.75×, about two lines. */
const MAX_GROW = SCALED_ZONE_HEIGHT * 0.75;
/** One arrow key on the handle. */
const GROW_STEP = MAX_GROW / 4;

/**
 * The pane handle, as on Fluent Mobile's Range Review: dragging it up zooms the waveform in with the
 * room the text gives up, and dragging it down zooms back out.
 */
function PaneHandle({
  grow,
  onGrow,
}: {
  grow: number;
  onGrow: React.Dispatch<React.SetStateAction<number>>;
}) {
  const from = React.useRef<{ y: number; grow: number } | null>(null);
  const clampGrow = (next: number) => Math.min(MAX_GROW, Math.max(0, next));
  const zoom = Math.round((1 + grow / SCALED_ZONE_HEIGHT) * 100);
  return (
    <div
      aria-label='Waveform zoom'
      aria-valuemax={Math.round((1 + MAX_GROW / SCALED_ZONE_HEIGHT) * 100)}
      aria-valuemin={100}
      aria-valuenow={zoom}
      aria-valuetext={`${zoom}%`}
      className='flex shrink-0 cursor-row-resize touch-none justify-center py-4 outline-none focus-visible:ring-2 focus-visible:ring-tone-ink'
      onKeyDown={event => {
        const up = event.key === 'ArrowUp' || event.key === 'ArrowRight';
        const down = event.key === 'ArrowDown' || event.key === 'ArrowLeft';
        if (!up && !down) return;
        event.preventDefault();
        onGrow(g => clampGrow(g + (up ? GROW_STEP : -GROW_STEP)));
      }}
      onPointerCancel={() => (from.current = null)}
      onPointerDown={event => {
        event.currentTarget.setPointerCapture?.(event.pointerId);
        from.current = { y: event.clientY, grow };
      }}
      onPointerMove={event => {
        // Up is negative: the text gives up what the finger travels.
        if (from.current) onGrow(clampGrow(from.current.grow - (event.clientY - from.current.y)));
      }}
      onPointerUp={() => (from.current = null)}
      role='slider'
      tabIndex={0}
    >
      <span className='h-1 w-10 rounded-full bg-fg-secondary opacity-(--opacity-disabled)' />
    </div>
  );
}

/** "Verse 18" or "Verses 18, 19", or nothing for the whole pericope. */
const versesLabel = (picked?: number[]) =>
  picked?.length
    ? `${picked.length > 1 ? 'Verses' : 'Verse'} ${[...picked].sort((a, b) => a - b).join(', ')}`
    : null;

/**
 * Which verse a comment is about, if the commenter knows. Optional: with none picked it's about the
 * whole pericope, since nothing can tell which verse a stretch of the take falls in.
 */
function VersePicker({ picked, onChange }: { picked: number[]; onChange: (v: number[]) => void }) {
  return (
    <div aria-label='Which verse? Optional' className='flex flex-col gap-2' role='group'>
      <p className='text-meta text-fg-secondary'>Which verse? (optional)</p>
      <div className='flex flex-wrap gap-2'>
        {verses.map(({ number }) => {
          const on = picked.includes(number);
          return (
            <Button
              aria-pressed={on}
              key={number}
              onClick={() => onChange(on ? picked.filter(n => n !== number) : [...picked, number])}
              size='sm'
              variant={on ? 'soft' : 'outline'}
            >
              {number}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

export interface TakeModeProps {
  /** Who's signed in. Their own comments read as theirs. */
  me: string;
  /** The official take: the one take a review comments on. */
  take: OwnedTake;
  /** Whether `me` can comment on it at this stage. */
  canComment: boolean;
  /** Comments already on it, synced from other phones. */
  comments: SavedComment[];
  /** Called with the new count each time `me` saves a comment. */
  onCommentsChange?: (count: number) => void;
  /** Header buttons before Close, like Finish the peer check. `busy` while a comment is open. */
  actions?: (busy: boolean) => React.ReactNode;
  /** The caption row's end when `me` can't comment, like Re-record. */
  officialAction?: React.ReactNode;
}

/**
 * The blue take mode: the official take and the comments on it. Mark a range and record or write a
 * comment, or hear what others left. Everyone's takes live on the fan in the player's Record mode,
 * so there's no owner to pick here, and nobody takes turns.
 */
export function TakeMode(props: TakeModeProps) {
  // Each face is the person's account face, the same on every phone, so nothing here hands out
  // colors.
  return <TakeModeBody {...props} />;
}

function TakeModeBody({
  me,
  take: front,
  canComment,
  comments: synced,
  onCommentsChange,
  actions,
  officialAction,
}: TakeModeProps) {
  const { back } = useProto();

  const [comments, setComments] = React.useState<Comment[]>(synced);
  // Someone hearing comments starts on the first one; someone about to comment starts at the top.
  const [range, setRange] = React.useState<ReviewRange>(() => {
    const first = canComment ? undefined : [...synced].sort((a, b) => a.start - b.start)[0];
    return first ? { start: first.start, end: first.end } : { start: 1, end: 8 };
  });
  const [mode, setMode] = React.useState<RangeWaveformMode>('idle');
  const [writing, setWriting] = React.useState<string | null>(null);
  const [playhead, setPlayhead] = React.useState(0);
  const [live, setLive] = React.useState<number[]>([]);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [playingId, setPlayingId] = React.useState<string | null>(null);
  const [commentAt, setCommentAt] = React.useState(0);
  // A reviewer starts on the text; someone hearing comments starts on the comments.
  const [textOn, setTextOn] = React.useState(canComment);
  const [picked, setPicked] = React.useState<number[]>([]);
  const [grow, setGrow] = React.useState(0);

  const commenting = canComment;
  const recording = mode === 'recording';
  const busy = recording || writing !== null;
  const playingAny = mode === 'playing' || mode === 'playingRange';
  // Comments belong to the take they were made on, even if another take is made official later.
  const shown = comments;
  const levels = React.useMemo(() => levelsFor(front), [front]);
  const duration = front.levels.length / 10;

  useTicker(recording, () => setLive([...live, speech(1, live.length * 3 + 11)[0]!]));
  useTicker(playingAny, () => {
    if (playhead + 0.1 < (mode === 'playingRange' ? range.end : duration)) {
      return setPlayhead(playhead + 0.1);
    }
    setMode('idle');
  });
  const playing = comments.find(c => c.id === playingId);
  useTicker(!!playing, () => {
    const at = commentAt + 1 / (playing?.levels?.length ?? 1);
    if (at < 1) return setCommentAt(at);
    setCommentAt(1);
    setPlayingId(null);
  });

  const stopPlayback = () => {
    if (playingAny) setMode('idle');
    setPlayingId(null);
  };
  const play = (kind: 'playing' | 'playingRange') => {
    if (mode === kind) return setMode('idle');
    setPlayingId(null);
    setPlayhead(range.start);
    setMode(kind);
  };
  const save = (comment: Omit<Comment, 'id' | 'author' | 'start' | 'end' | 'verses'>) => {
    const saved = [
      ...comments,
      {
        id: `${me}-${comments.length + 1}`,
        author: me,
        ...range,
        ...comment,
        ...(picked.length ? { verses: picked } : null),
      },
    ];
    setComments(saved);
    setPicked([]);
    onCommentsChange?.(saved.filter(c => c.author === me).length);
  };
  const toggleRecord = () => {
    if (recording) {
      save({ levels: live.length ? live : [0.2] });
      setMode('idle');
      return;
    }
    stopPlayback();
    setSelectedId(null);
    setLive([]);
    setMode('recording');
  };
  const startWriting = () => {
    stopPlayback();
    setSelectedId(null);
    setWriting('');
  };
  const select = (id: string) => {
    if (busy) return;
    stopPlayback();
    const picked = comments.find(c => c.id === id);
    if (picked && selectedId !== id) setRange({ start: picked.start, end: picked.end });
    setSelectedId(s => (s === id ? null : id));
  };
  const playComment = (id: string) => {
    if (busy) return;
    if (playingId === id) return setPlayingId(null);
    setMode('idle');
    setCommentAt(0);
    setPlayingId(id);
  };

  const timeLabel = playingAny
    ? formatTime(playhead)
    : `${formatTime(range.start)}–${formatTime(range.end)}`;
  const rangeLabel = `${formatTime(range.start)} – ${formatTime(range.end)}`;
  // Take mode is only ever the official take, so the title says whose it is, and its number.
  const title = `${front.owner === me ? 'Your' : `${front.owner}’s`} take ${front.number}`;

  /** What the caption row ends with, by whose take is in front and what `me` may do with it. */
  const captionEnd = (() => {
    if (busy) return null;
    if (commenting) {
      return (
        <IconButton label='Write a comment' onClick={startWriting} size='xl' variant='flat'>
          <PencilSimpleIcon weight='bold' />
        </IconButton>
      );
    }
    return officialAction ?? null;
  })();
  return (
    <div className='flex h-full flex-col bg-bg-default' data-skin='next' data-slot='next-screen'>
      <div
        className='flex min-h-0 flex-1 flex-col bg-bg-default text-fg-primary'
        data-mode='accent'
      >
        <header className='flex shrink-0 items-center gap-3 px-5 pt-3'>
          <h1 className='flex-1 truncate text-overline'>{title}</h1>
          <IconButton
            label='Show the text'
            onClick={() => setTextOn(on => !on)}
            selected={textOn}
            size='xl'
            variant='flat'
          >
            <TextAlignLeftIcon weight='bold' />
          </IconButton>
          {actions?.(busy)}
          <IconButton disabled={busy} label='Close' onClick={back} size='xl' variant='flat'>
            <XIcon weight='bold' />
          </IconButton>
        </header>

        <div className='relative mt-2 min-h-0 flex-1 overflow-hidden'>
          {textOn ? (
            // The text isn't timed to the take, so nothing in it lights up or follows playback: the
            // reviewer scrolls it. The range on the waveform is what a comment is anchored to.
            <div className='h-full overflow-y-auto pt-10 pb-12'>
              <div className='mx-4 flex flex-wrap gap-y-1'>
                {script.map((w, i) => (
                  <Word key={i} size='lead' variant={w.verse ? 'verse' : 'plain'}>
                    {w.text}
                  </Word>
                ))}
              </div>
            </div>
          ) : (
            <div className='flex h-full flex-col gap-3 overflow-y-auto py-3 ps-5 pe-6'>
              {shown.length === 0 && !busy ? (
                <p className='ms-14 text-meta text-fg-secondary'>No comments yet</p>
              ) : null}
              {shown.map(c => (
                <div className='flex items-center gap-3' key={c.id}>
                  <Avatar name={c.author} size='md' />
                  <div className='flex min-w-0 flex-1 flex-col gap-1'>
                    <p className='text-meta text-fg-secondary'>
                      {[`${formatTime(c.start)}–${formatTime(c.end)}`, versesLabel(c.verses)]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    <NoteCard
                      label={commentLabel(c)}
                      levels={c.levels}
                      onPlay={busy || c.text ? undefined : () => playComment(c.id)}
                      onSelect={busy ? undefined : () => select(c.id)}
                      playing={c.id === playingId}
                      progress={commentAt}
                      selected={c.id === selectedId}
                      size='compact'
                      text={c.text}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className='pointer-events-none absolute inset-x-0 top-0 h-12 bg-linear-to-b from-bg-default to-transparent' />
          <div className='pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-bg-default to-transparent' />
        </div>

        {busy ? (
          // Over the pane handle and the markers' room, so the tail ends just above the range.
          <div className='relative z-10 -mb-17 flex shrink-0 flex-col gap-3 px-5 pt-2'>
            <VersePicker onChange={setPicked} picked={picked} />
            {/* The range always sits at the waveform's center, so the tail at the center points at it. */}
            <div className='relative flex justify-center'>
              {recording ? (
                <NoteCardRecording levels={live} rangeLabel={rangeLabel} />
              ) : (
                <NoteCardWriting
                  author={me}
                  className='w-full'
                  onSave={() => {
                    save({ text: (writing ?? '').trim() });
                    setWriting(null);
                  }}
                  onValueChange={setWriting}
                  rangeLabel={rangeLabel}
                  value={writing ?? ''}
                />
              )}
              <span
                aria-hidden
                className='absolute -bottom-1.5 size-3.5 rotate-45 border-r-2 border-b-2 border-accent-comment bg-surface-sunken'
              />
            </div>
          </div>
        ) : null}

        <PaneHandle grow={grow} onGrow={setGrow} />
        <div className='shrink-0'>
          <RangeWaveform
            commentLabel={commentLabel}
            comments={shown}
            duration={duration}
            levels={levels}
            mode={writing !== null ? 'recording' : mode}
            onPlay={() => play('playingRange')}
            onRangeChange={r => {
              setSelectedId(null);
              setPlayingId(null);
              setRange(r);
            }}
            onSelectComment={select}
            playhead={playhead}
            range={range}
            scale={1 + grow / SCALED_ZONE_HEIGHT}
            selectedId={selectedId}
          />
        </div>

        <div className='flex min-h-16 shrink-0 items-center gap-3 px-6 py-3'>
          {/* Who's commenting while you can, otherwise whose take this is. */}
          <Avatar name={busy || commenting ? me : front.owner} size={44} />
          <p className='min-w-0 flex-1 truncate text-title'>
            {timeLabel}
            <span className='text-meta text-fg-secondary'> / {formatTime(duration)}</span>
          </p>
          {captionEnd}
        </div>
      </div>
      <HardwarePanel modeLocked onRecordModeChange={() => undefined} recordMode>
        <Key
          active={recording}
          announceLatched={false}
          disabled={!commenting || writing !== null}
          label={recording ? 'Save the comment' : 'Record a comment'}
          onClick={toggleRecord}
        >
          {recording ? (
            <PauseIcon className='text-accent-record' weight='fill' />
          ) : (
            <CircleIcon className='text-accent-record' weight='fill' />
          )}
        </Key>
        <Key
          active={mode === 'playing'}
          announceLatched={false}
          disabled={busy}
          label={mode === 'playing' ? 'Pause' : 'Play on from the range'}
          onClick={() => play('playing')}
        >
          {mode === 'playing' ? <PauseIcon weight='fill' /> : <PlayIcon weight='fill' />}
        </Key>
        <Key disabled label='Finish take'>
          <EjectIcon weight='fill' />
        </Key>
      </HardwarePanel>
    </div>
  );
}
