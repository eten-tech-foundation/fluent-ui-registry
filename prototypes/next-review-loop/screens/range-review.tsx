'use client';

import {
  CheckIcon,
  CircleIcon,
  EjectIcon,
  PauseIcon,
  PlayIcon,
  TextAlignLeftIcon,
  XIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { CommentCard, CommentPill } from '@/registry/web/ui/comment-pill';
import { HardwarePanel } from '@/registry/web/ui/hardware-panel';
import { Key } from '@/registry/web/ui/key';
import { PassButton } from '@/registry/web/ui/pass-button';
import {
  BARS_PER_SECOND,
  type RangeComment,
  RangeWaveform,
  type RangeWaveformMode,
  type ReviewRange,
} from '@/registry/web/ui/range-waveform';
import { ReviewerAvatar, ReviewerTurnOrder } from '@/registry/web/ui/reviewer-avatar';
import { RoundButton } from '@/registry/web/ui/round-button';
import { formatTime } from '@/registry/web/ui/waveform';
import { Word, type WordVariant } from '@/registry/web/ui/word';

import {
  reviewRounds,
  script,
  SECONDS_PER_WORD,
  type ScriptWord,
  speech,
  TAKE_SECONDS,
} from '../data';
import { useTicker } from '../parts';

/** The gallery's pane is 292 tall, the gutter 76 wide. On a full screen the pane takes the rest. */
const PANE_HEIGHT = 292;
const GUTTER_AVATAR = 28;
/** Where the range's first line rests in the pane: the third line down. */
const LINE_ANCHOR = 88;
const HANDOVER_MS = 1400;
const levels = speech(TAKE_SECONDS * BARS_PER_SECOND, 2);

interface Comment extends RangeComment {
  levels: number[];
}

/** Earlier reviewers to see, or the current one's own comments. */
type Viewing = 'mine' | 'all' | string;

const commentLabel = (c: RangeComment) =>
  `${c.author}’s comment, ${formatTime(c.start)} to ${formatTime(c.end)}`;

export function RangeReviewScreen() {
  const { state } = useProto();
  const round = state.reviewers === 'group' ? reviewRounds.group : reviewRounds.ravi;
  return (
    <ReviewerTurnOrder.Provider value={round}>
      <Review round={round} />
    </ReviewerTurnOrder.Provider>
  );
}

function Review({ round }: { round: readonly string[] }) {
  const { setState, back } = useProto();
  const [turn, setTurn] = React.useState(0);
  const [comments, setComments] = React.useState<Comment[]>([]);
  const [range, setRange] = React.useState<ReviewRange>({ start: 1, end: 8 });
  const [mode, setMode] = React.useState<RangeWaveformMode>('idle');
  const [playhead, setPlayhead] = React.useState(0);
  const [live, setLive] = React.useState<number[]>([]);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [playingId, setPlayingId] = React.useState<string | null>(null);
  const [commentAt, setCommentAt] = React.useState(0);
  const [textOn, setTextOn] = React.useState(true);
  const [viewing, setViewing] = React.useState<Viewing>('mine');
  const [nudge, setNudge] = React.useState(false);
  const [handover, setHandover] = React.useState<string | null>(null);
  const [lines, setLines] = React.useState<{ y: number[]; height: number }>({ y: [], height: 0 });
  const wordsRef = React.useRef<HTMLDivElement>(null);

  const reviewer = round[turn]!;
  const next = round[turn + 1];
  const recording = mode === 'recording';
  const playingAny = mode === 'playing' || mode === 'playingRange';
  const shown = comments.filter(c =>
    viewing === 'all' ? true : viewing === 'mine' ? c.author === reviewer : c.author === viewing
  );
  const others = round.filter(r => r !== reviewer && comments.some(c => c.author === r));

  useTicker(recording, () => setLive([...live, speech(1, live.length * 3 + 11)[0]!]));
  useTicker(playingAny, () => {
    if (playhead + 0.1 < (mode === 'playingRange' ? range.end : TAKE_SECONDS)) {
      return setPlayhead(playhead + 0.1);
    }
    setMode('idle');
  });
  const playing = comments.find(c => c.id === playingId);
  useTicker(!!playing, () => {
    const at = commentAt + 1 / (playing?.levels.length ?? 1);
    if (at < 1) return setCommentAt(at);
    setCommentAt(1);
    setPlayingId(null);
  });

  React.useEffect(() => {
    if (!handover) return;
    const timer = setTimeout(() => {
      setHandover(null);
      setTurn(t => t + 1);
      setViewing('mine');
    }, HANDOVER_MS);
    return () => clearTimeout(timer);
  }, [handover]);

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
  const toggleRecord = () => {
    if (recording) {
      const saved = [
        ...comments,
        {
          id: `comment-${comments.length + 1}`,
          author: reviewer,
          ...range,
          levels: live.length ? live : [0.2],
        },
      ];
      setComments(saved);
      setState({ comments: saved.length });
      setMode('idle');
      setNudge(true);
      setViewing('mine');
      return;
    }
    stopPlayback();
    setSelectedId(null);
    setLive([]);
    setMode('recording');
  };
  const select = (id: string) => {
    if (recording) return;
    stopPlayback();
    const picked = comments.find(c => c.id === id);
    if (picked && selectedId !== id) setRange({ start: picked.start, end: picked.end });
    setSelectedId(s => (s === id ? null : id));
  };
  const playComment = (id: string) => {
    if (recording) return;
    if (playingId === id) return setPlayingId(null);
    setMode('idle');
    setCommentAt(0);
    setPlayingId(id);
  };
  const pass = () => {
    if (!next) return;
    stopPlayback();
    setSelectedId(null);
    setNudge(false);
    setHandover(next);
  };

  const styleOf = (w: ScriptWord): WordVariant => {
    if (w.verse) return 'verse';
    const inRange = w.at >= range.start && w.at < range.end;
    if (recording && inRange) return 'recording';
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

  return (
    <div className='flex h-full flex-col bg-bg-default' data-skin='next' data-slot='next-screen'>
      <div
        className='flex min-h-0 flex-1 flex-col bg-bg-default text-fg-primary'
        data-mode='accent'
      >
        <header className='flex shrink-0 items-center gap-3 px-5 py-3'>
          <h1 className='flex-1 truncate text-overline'>Review · Take 2</h1>
          <RoundButton
            label='Show the text'
            onClick={() => setTextOn(on => !on)}
            selected={textOn}
            variant='flat'
          >
            <TextAlignLeftIcon weight='bold' />
          </RoundButton>
          <ProtoLink link='review.finish'>
            <RoundButton disabled={recording} label='Finish the peer check' variant='flat'>
              <CheckIcon weight='bold' />
            </RoundButton>
          </ProtoLink>
          <RoundButton label='Close review' onClick={back} variant='flat'>
            <XIcon weight='bold' />
          </RoundButton>
        </header>

        <div
          className='relative mt-4 min-h-0 flex-1 overflow-hidden'
          style={{ minHeight: PANE_HEIGHT }}
        >
          {textOn ? (
            <div
              className='relative transition-transform duration-release ease-standard motion-reduce:transition-none'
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
                <ReviewerAvatar
                  className='absolute start-5'
                  key={c.id}
                  name={c.author}
                  ring={c.id === selectedId ? 'selected' : 'gap'}
                  size={GUTTER_AVATAR}
                  style={{ top: lineAt(c.start) + (lines.height - GUTTER_AVATAR) / 2 }}
                />
              ))}
              {recording ? (
                <>
                  <ReviewerAvatar
                    className='absolute start-5'
                    name={reviewer}
                    ring='recording'
                    size={GUTTER_AVATAR}
                    style={{ top: lineAt(range.start) }}
                  />
                  <CommentCard
                    className='absolute start-[60px]'
                    levels={live}
                    rangeLabel={rangeLabel}
                    style={{ top: lineAt(range.start) }}
                  />
                </>
              ) : null}
            </div>
          ) : (
            <div className='flex h-full flex-col gap-3 overflow-y-auto py-3 ps-5 pe-6'>
              {shown.length === 0 && !recording ? (
                <p className='ms-14 text-meta text-fg-secondary'>No comments yet</p>
              ) : null}
              {shown.map(c => (
                <div className='flex items-center gap-3' key={c.id}>
                  <ReviewerAvatar name={c.author} size={32} />
                  <CommentPill
                    label={commentLabel(c)}
                    levels={c.levels}
                    onPlay={recording ? undefined : () => playComment(c.id)}
                    onSelect={recording ? undefined : () => select(c.id)}
                    playing={c.id === playingId}
                    progress={commentAt}
                    selected={c.id === selectedId}
                  />
                </div>
              ))}
              {recording ? (
                <div className='flex items-center gap-3'>
                  <ReviewerAvatar name={reviewer} ring='recording' size={32} />
                  <CommentCard levels={live} rangeLabel={rangeLabel} />
                </div>
              ) : null}
            </div>
          )}
          <div className='pointer-events-none absolute inset-x-0 top-0 h-12 bg-linear-to-b from-bg-default to-transparent' />
          <div className='pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-bg-default to-transparent' />
          {handover ? (
            <div className='absolute inset-0 grid place-items-center'>
              <span className='absolute size-[180px] rounded-full bg-fg-primary/16' />
              <ReviewerAvatar label={`${handover}’s turn`} name={handover} size={132} />
            </div>
          ) : null}
        </div>

        <div className='shrink-0 pt-2'>
          <RangeWaveform
            commentLabel={commentLabel}
            comments={shown}
            duration={TAKE_SECONDS}
            levels={levels}
            mode={mode}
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
          {others.length > 0 ? (
            <div className='flex flex-1 gap-3'>
              {round
                .filter(r => r === reviewer || others.includes(r))
                .map(r => {
                  const count = comments.filter(c => c.author === r).length;
                  const active =
                    viewing === 'all' || viewing === r || (viewing === 'mine' && r === reviewer);
                  return (
                    <button
                      aria-label={`${r}, ${count} ${count === 1 ? 'comment' : 'comments'}`}
                      aria-pressed={active}
                      className='relative cursor-pointer rounded-full focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:outline-none'
                      key={r}
                      onClick={() =>
                        setViewing(v =>
                          r === reviewer ? (v === 'all' ? 'mine' : 'all') : v === r ? 'mine' : r
                        )
                      }
                      type='button'
                    >
                      <ReviewerAvatar name={r} ring={active ? 'selected' : 'gap'} size={44} />
                      {count > 0 ? (
                        <span className='absolute -end-0.5 -bottom-0.5 grid h-5 min-w-5 place-items-center rounded-full border-2 border-bg-default bg-surface-inverse text-label text-fg-on-inverse'>
                          {count}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
            </div>
          ) : (
            <>
              <ReviewerAvatar label={`${reviewer} is reviewing`} name={reviewer} size={44} />
              <p className='flex-1 text-title'>
                {timeLabel}
                <span className='text-meta text-fg-secondary'> / {formatTime(TAKE_SECONDS)}</span>
              </p>
            </>
          )}
          {next && !recording && !handover ? (
            <PassButton nextReviewer={next} nudge={nudge} onPass={pass} />
          ) : null}
        </div>
      </div>
      <HardwarePanel modeLocked onRecordModeChange={() => undefined} recordMode>
        <Key
          active={recording}
          announceLatched={false}
          disabled={handover !== null}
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
          disabled={recording || handover !== null}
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
