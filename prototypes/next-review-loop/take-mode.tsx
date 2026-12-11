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
} from '@/registry/web/ui/range-waveform';
import { formatTime } from '@/registry/web/ui/waveform';
import { Word, type WordVariant } from '@/registry/web/ui/word';

import {
  type OwnedTake,
  type SavedComment,
  script,
  SECONDS_PER_WORD,
  type ScriptWord,
  speech,
  TAKE_SECONDS,
} from './data';
import { useTicker } from './parts';

const GUTTER_AVATAR = 28;
/** Where the range's first line rests in the pane: the third line down. */
const LINE_ANCHOR = 88;
const levelsFor = (take: OwnedTake) =>
  speech(TAKE_SECONDS * BARS_PER_SECOND, Number(take.id.replace(/\D/g, '')) + take.owner.length);

type Comment = SavedComment & RangeComment;

const commentLabel = (c: RangeComment) =>
  `${c.author}’s comment, ${formatTime(c.start)} to ${formatTime(c.end)}`;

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
  const [textOn, setTextOn] = React.useState(true);
  const [lines, setLines] = React.useState<{ y: number[]; height: number }>({ y: [], height: 0 });
  const wordsRef = React.useRef<HTMLDivElement>(null);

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

  React.useLayoutEffect(() => {
    const words = wordsRef.current;
    if (!words || !textOn) return;
    const measure = () => {
      const spans = [...words.children] as HTMLElement[];
      setLines({ y: spans.map(s => s.offsetTop), height: spans[0]?.offsetHeight ?? 0 });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(words);
    return () => observer.disconnect();
  }, [textOn]);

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
  const save = (comment: Omit<Comment, 'id' | 'author' | 'start' | 'end'>) => {
    const saved = [
      ...comments,
      { id: `${me}-${comments.length + 1}`, author: me, ...range, ...comment },
    ];
    setComments(saved);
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

  const styleOf = (w: ScriptWord): WordVariant => {
    if (w.verse) return 'verse';
    const inRange = w.at >= range.start && w.at < range.end;
    if (busy && inRange) return 'recording';
    const heard = w.at + SECONDS_PER_WORD <= playhead;
    const now = w.at <= playhead && !heard;
    if (mode === 'playing') {
      if (now) return 'current';
      if (heard && w.at >= range.start) return 'read';
    } else if (inRange) {
      if (mode !== 'playingRange') return 'current';
      return heard ? 'read' : now ? 'current' : 'ahead';
    }
    if (shown.some(c => w.at >= c.start && w.at < c.end)) return 'marked';
    return 'plain';
  };

  const lineAt = (seconds: number) => {
    const i = script.findIndex(w => !w.verse && w.at >= seconds);
    return lines.y[i < 0 ? script.length - 1 : i] ?? 0;
  };
  const scroll = Math.min(0, LINE_ANCHOR - lineAt(playingAny ? playhead : range.start));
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
            <div
              className='relative pt-10 transition-transform duration-release ease-standard motion-reduce:transition-none'
              style={{ transform: `translateY(${scroll}px)` }}
            >
              <div className='ms-[76px] me-6 flex flex-wrap gap-y-1' ref={wordsRef}>
                {script.map((w, i) => (
                  <Word key={i} size='lead' variant={styleOf(w)}>
                    {w.text}
                  </Word>
                ))}
              </div>
              {shown.map(c => (
                <Avatar
                  className='absolute start-5'
                  key={c.id}
                  name={c.author}
                  ring={c.id === selectedId ? 'selected' : 'gap'}
                  size={GUTTER_AVATAR}
                  style={{ top: lineAt(c.start) + (lines.height - GUTTER_AVATAR) / 2 }}
                />
              ))}
              {busy ? (
                <Avatar
                  className='absolute start-5'
                  name={me}
                  ring='recording'
                  size={GUTTER_AVATAR}
                  style={{ top: lineAt(range.start) }}
                />
              ) : null}
              {recording ? (
                <NoteCardRecording
                  className='absolute start-[60px]'
                  levels={live}
                  rangeLabel={rangeLabel}
                  style={{ top: lineAt(range.start) }}
                />
              ) : null}
              {writing !== null ? (
                <NoteCardWriting
                  author={me}
                  className='absolute start-[60px] end-6 z-10'
                  onSave={() => {
                    save({ text: writing.trim() });
                    setWriting(null);
                  }}
                  onValueChange={setWriting}
                  rangeLabel={rangeLabel}
                  style={{ top: lineAt(range.start) }}
                  value={writing}
                />
              ) : null}
            </div>
          ) : (
            <div className='flex h-full flex-col gap-3 overflow-y-auto py-3 ps-5 pe-6'>
              {shown.length === 0 && !busy ? (
                <p className='ms-14 text-meta text-fg-secondary'>No comments yet</p>
              ) : null}
              {shown.map(c => (
                <div className='flex items-center gap-3' key={c.id}>
                  <Avatar name={c.author} size='md' />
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
              ))}
              {recording ? (
                <div className='flex items-center gap-3'>
                  <Avatar name={me} ring='recording' size='md' />
                  <NoteCardRecording levels={live} rangeLabel={rangeLabel} />
                </div>
              ) : null}
              {writing !== null ? (
                <div className='flex items-start gap-3'>
                  <Avatar name={me} ring='recording' size='md' />
                  <NoteCardWriting
                    author={me}
                    className='flex-1'
                    onSave={() => {
                      save({ text: writing.trim() });
                      setWriting(null);
                    }}
                    onValueChange={setWriting}
                    rangeLabel={rangeLabel}
                    value={writing}
                  />
                </div>
              ) : null}
            </div>
          )}
          <div className='pointer-events-none absolute inset-x-0 top-0 h-12 bg-linear-to-b from-bg-default to-transparent' />
          <div className='pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-bg-default to-transparent' />
        </div>

        <div className='shrink-0 pt-2'>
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
