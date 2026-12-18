'use client';

import {
  ArrowLeftIcon,
  BookOpenTextIcon,
  ChartLineUpIcon,
  ChatsCircleIcon,
  ClipboardTextIcon,
  FolderSimpleIcon,
  PauseIcon,
  PlayIcon,
  StopIcon,
  UsersThreeIcon,
} from '@phosphor-icons/react';
import Link from 'next/link';
import * as React from 'react';

import { catChipStyle } from '@/registry/web/lib/category-colors';
import { cn } from '@/registry/web/lib/cn';
import { FluentScope } from '@/registry/web/lib/scope';
import { ringFills } from '@/registry/web/lib/workflow';
import { AppShell, AppShellBody, AppShellHeader, AppShellMain } from '@/registry/web/ui/app-shell';
import { AudioClip } from '@/registry/web/ui/audio-clip';
import { Avatar, AvatarFallback, AvatarStack } from '@/registry/web/ui/avatar';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/registry/web/ui/breadcrumb';
import { Button } from '@/registry/web/ui/button';
import { IconButton } from '@/registry/web/ui/icon-button';
import { Key, KeyDeck } from '@/registry/web/ui/key';
import {
  NoteCard,
  NoteCardActions,
  NoteCardCaption,
  NoteCardFooter,
  NoteCardHeader,
  NoteCardTranscript,
  NoteCardTranslation,
} from '@/registry/web/ui/note-card';
import { PassagePager } from '@/registry/web/ui/passage-pager';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarNav,
  SidebarNavCount,
  SidebarNavItem,
  SidebarTrigger,
} from '@/registry/web/ui/sidebar';
import { StageRing } from '@/registry/web/ui/stage-ring';
import { toast, Toaster } from '@/registry/web/ui/toaster';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/web/ui/tooltip';
import { Verse, VerseMark } from '@/registry/web/ui/verse-text';
import { formatTime, Waveform, WaveformBars, WaveformRegion } from '@/registry/web/ui/waveform';

import {
  type NoteState,
  type PassageSummary,
  passages,
  type Review,
  type Reviewer,
  reviews,
  waitingCopy,
} from './data';
import {
  cursorOf,
  forDrafterCount,
  initialState,
  isClosed,
  LEAD_IN,
  noteById,
  reduce,
  visibleNotes,
} from './review-state';

const stageNames: Record<string, string> = {
  not_started: 'Not started',
  draft: 'Drafting',
  peer_check: 'Peer check',
  community_review: 'Community review',
  linguist_check: 'Linguist check',
  theological_check: 'Theological check',
  consultant_check: 'Consultant check',
  complete: 'Complete',
};

const nextStage: Record<string, string> = {
  draft: 'Peer check',
  peer_check: 'Community review',
  community_review: 'Linguist check',
  linguist_check: 'Theological check',
  theological_check: 'Consultant check',
  consultant_check: 'Complete',
};

const nav = [
  { label: 'Projects', icon: FolderSimpleIcon, active: true },
  { label: 'Review queue', icon: ClipboardTextIcon, count: 6 },
  { label: 'Team', icon: UsersThreeIcon },
  { label: 'Resources', icon: BookOpenTextIcon },
  { label: 'Reports', icon: ChartLineUpIcon },
];

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement && !!target.closest('input, textarea, [contenteditable="true"]')
  );
}

function isControl(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    !!target.closest(
      'button, a, [role="button"], [role="slider"], input, textarea, [contenteditable="true"]'
    )
  );
}

function ReviewerAvatar({
  reviewer,
  muted = false,
  className,
}: {
  reviewer: Reviewer;
  /** Grayed out while someone else's note plays, as in mobile's peer check. */
  muted?: boolean;
  className?: string;
}) {
  return (
    <Avatar
      className={cn(
        'transition-[filter] duration-release ease-standard',
        muted && 'grayscale',
        className
      )}
      size='sm'
      style={catChipStyle(reviewer.color)}
    >
      <AvatarFallback>{reviewer.initials}</AvatarFallback>
    </Avatar>
  );
}

function PassageSidebar() {
  return (
    <Sidebar closeLabel='Close' label='Navigation'>
      <SidebarHeader>
        <span className='truncate text-title'>Living Water Initiative</span>
        <SidebarTrigger className='ms-auto -me-2' label='Collapse sidebar' />
      </SidebarHeader>
      <SidebarContent>
        <SidebarNav aria-label='Main'>
          {nav.map(item => (
            <SidebarNavItem key={item.label} active={item.active} href='#'>
              <item.icon />
              {item.label}
              {item.count ? <SidebarNavCount>{item.count}</SidebarNavCount> : null}
            </SidebarNavItem>
          ))}
        </SidebarNav>
      </SidebarContent>
      <SidebarFooter>
        <div className='flex items-center gap-2.5 px-3'>
          <Avatar size='sm'>
            <AvatarFallback>TH</AvatarFallback>
          </Avatar>
          <div className='flex min-w-0 flex-col'>
            <span className='truncate text-label'>Thomas</span>
            <span className='truncate text-body-sm text-fg-secondary'>Project manager</span>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

function StageSummary({ passage }: { passage: PassageSummary }) {
  const stage = stageNames[passage.status] ?? '';
  return (
    <div className='flex items-center gap-2 text-meta text-fg-secondary'>
      <StageRing
        className='text-tone-ink'
        fills={ringFills({ status: passage.status })}
        kind='stage'
        label={stage}
      />
      <span aria-hidden>{stage}</span>
    </div>
  );
}

function Waiting({ passage }: { passage: PassageSummary }) {
  const copy = waitingCopy(passage.status);
  return (
    <div className='flex flex-col gap-10 px-8 py-6'>
      <div className='flex flex-wrap items-start justify-between gap-6'>
        <div className='flex flex-col gap-1'>
          <h1 className='text-heading'>{passage.title}</h1>
          <span className='text-meta text-fg-secondary'>{passage.detail}</span>
        </div>
        <StageSummary passage={passage} />
      </div>
      <div className='mx-auto flex max-w-sm flex-col items-center gap-2 py-16 text-center'>
        <ChatsCircleIcon aria-hidden className='mb-2 size-10 text-fg-secondary' />
        <h2 className='text-title'>{copy.title}</h2>
        <p className='text-body text-fg-secondary'>{copy.detail}</p>
      </div>
    </div>
  );
}

const statusLabel = (state: NoteState | undefined, drafter: string): string =>
  ({
    new: 'New',
    heard: '',
    replied: 'Replied',
    resolved: 'Resolved',
    'for-drafter': `For ${drafter}`,
    sent: 'Sent',
  })[state ?? 'heard'];

/** Overlapping notes take the next bracket lane up on the waveform, so each stays visible. */
function lanes(notes: { id: string; start: number; end: number }[]): Record<string, number> {
  const ends: number[] = [];
  const result: Record<string, number> = {};
  for (const note of [...notes].sort((a, b) => a.start - b.start)) {
    let lane = ends.findIndex(end => end <= note.start);
    if (lane < 0) lane = ends.length;
    ends[lane] = note.end;
    result[note.id] = lane;
  }
  return result;
}

function PassageReviewBody({ passage, review }: { passage: PassageSummary; review: Review }) {
  const [state, dispatch] = React.useReducer(
    (current: ReturnType<typeof initialState>, action: Parameters<typeof reduce>[2]) =>
      reduce(review, current, action),
    review,
    initialState
  );
  const [source, setSource] = React.useState<'source' | 'back'>('source');
  const rowsRef = React.useRef<HTMLDivElement>(null);
  const [cardTop, setCardTop] = React.useState(0);

  const drafter = review.drafter.short;
  const notes = visibleNotes(review, state.filter);
  const selected = noteById(review, state.selected);
  const openCount = notes.filter(note => !isClosed(state.states[note.id])).length;
  const marked = forDrafterCount(state);
  const cursor = cursorOf(review, state);
  const following = state.phase === 'take' || state.phase === 'context';
  const current =
    review.verses.find(verse => cursor >= verse.start && cursor < verse.end) ??
    review.verses.at(-1);
  const reviewer = (name: string) => review.reviewers.find(person => person.name === name)!;
  const laneOf = lanes(notes);
  const laneCount = Math.max(0, ...Object.values(laneOf)) + 1;
  const running = state.phase !== 'idle';
  const notePlaying = state.phase === 'context' || state.phase === 'note';
  const recording = state.phase === 'recording';

  React.useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      dispatch({ type: 'tick', seconds: (now - last) / 1000, level: Math.random() });
      last = now;
    }, 50);
    return () => window.clearInterval(timer);
  }, [running]);

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (isTyping(event.target)) return;
      if (event.key === 'Escape') dispatch({ type: 'deselect' });
      if (isControl(event.target)) return;
      if (event.key === ' ') {
        event.preventDefault();
        dispatch({ type: 'toggle-take' });
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
        event.preventDefault();
        dispatch({ type: 'step', by: 1 });
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
        event.preventDefault();
        dispatch({ type: 'step', by: -1 });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  React.useLayoutEffect(() => {
    const row =
      selected && rowsRef.current?.querySelector<HTMLElement>(`[data-verse="${selected.verse}"]`);
    if (row) setCardTop(row.offsetTop);
  }, [selected]);

  function send() {
    const count = marked;
    dispatch({ type: 'send' });
    toast.success(`Sent ${count} ${count === 1 ? 'note' : 'notes'} to ${review.drafter.name}`, {
      description: `${drafter} hears each note with its stretch of the take.`,
      action: { label: 'Undo', onClick: () => dispatch({ type: 'undo-send' }) },
    });
  }

  const sendLabel = state.sent
    ? `Sent to ${drafter}`
    : marked
      ? `Send ${marked} to ${drafter}`
      : `Send to ${drafter}`;
  const sendButton = (
    <Button
      disabled={!marked && !state.sent}
      onClick={marked ? send : undefined}
      variant={state.sent ? 'soft' : 'solid'}
    >
      {sendLabel}
    </Button>
  );

  return (
    <div className='flex min-h-full flex-col'>
      <div className='px-8 pt-6 pb-5'>
        <div className='flex flex-wrap items-start justify-between gap-6'>
          <div className='flex flex-col gap-1.5'>
            <h1 className='text-heading'>{passage.title}</h1>
            <div className='flex flex-wrap items-center gap-2 text-meta text-fg-secondary'>
              <span>{passage.detail}</span>
              <span aria-hidden>·</span>
              <div aria-label='Show notes from' role='group'>
                <AvatarStack size='sm'>
                  {review.reviewers.map(person => (
                    <button
                      key={person.name}
                      aria-label={person.name}
                      aria-pressed={state.filter === person.name}
                      className={cn(
                        'cursor-pointer rounded-full transition-opacity duration-release ease-standard outline-none focus-visible:ring-2 focus-visible:ring-tone-ink',
                        state.filter && state.filter !== person.name && 'opacity-35'
                      )}
                      onClick={() => dispatch({ type: 'filter', reviewer: person.name })}
                      type='button'
                    >
                      <ReviewerAvatar reviewer={person} />
                    </button>
                  ))}
                </AvatarStack>
              </div>
              <span>
                {state.filter ? `${state.filter} only · ` : ''}
                {openCount} open · {notes.length} notes
              </span>
            </div>
          </div>
          <div className='flex flex-wrap items-center gap-3'>
            <StageSummary passage={passage} />
            <Button
              onClick={() => toast.success(`Moved to ${nextStage[passage.status]}`)}
              variant='ghost'
            >
              Advance to {nextStage[passage.status]}
            </Button>
            {marked || state.sent ? (
              sendButton
            ) : (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span tabIndex={0}>{sendButton}</span>
                </TooltipTrigger>
                <TooltipContent>Mark a note For {drafter} to send it back</TooltipContent>
              </Tooltip>
            )}
          </div>
        </div>
      </div>

      <div className='bg-bg-default text-fg-primary' data-mode='accent'>
        <div className='flex items-start gap-5 px-8 pt-6 pb-4'>
          <div
            className='flex flex-col items-center gap-1.5'
            style={{ paddingBlockStart: laneCount * 32 }}
          >
            {/* Playback is a key on its deck, in hardware, not a loose button in the band. */}
            <KeyDeck className='rounded-[var(--radius-scale-xs)]' data-mode='hardware'>
              <Key
                active={state.phase === 'take'}
                announceLatched={false}
                label={state.phase === 'take' ? 'Pause the take' : 'Play the take'}
                size='sm'
                onClick={() => dispatch({ type: 'toggle-take' })}
              >
                {state.phase === 'take' ? (
                  <PauseIcon weight='fill' />
                ) : (
                  <PlayIcon className='rtl:-scale-x-100' weight='fill' />
                )}
              </Key>
            </KeyDeck>
            <span className='text-meta text-fg-secondary tabular-nums'>{formatTime(cursor)}</span>
          </div>
          <Waveform
            bars={review.take}
            className='min-w-0 flex-1'
            duration={review.duration}
            label={`${review.draft}, ${review.drafter.name}`}
            lanes={laneCount}
            marks={review.verses.map(verse => ({ at: verse.start, label: String(verse.number) }))}
            onSeek={at => dispatch({ type: 'seek', at })}
            position={cursor}
          >
            {notes.map(note => {
              const person = reviewer(note.reviewer);
              const isSelected = note.id === state.selected;
              return (
                <WaveformRegion
                  key={note.id}
                  action={
                    isSelected && !recording ? (
                      <IconButton
                        label={notePlaying ? 'Stop' : `Play ${note.reviewer}'s note in context`}
                        onClick={() => dispatch({ type: 'play-note', id: note.id })}
                        size='md'
                        tooltip={false}
                        variant='solid'
                      >
                        {notePlaying ? (
                          <PauseIcon weight='fill' />
                        ) : (
                          <PlayIcon className='rtl:-scale-x-100' weight='fill' />
                        )}
                      </IconButton>
                    ) : undefined
                  }
                  badge={
                    <ReviewerAvatar
                      className='size-6 text-[10px]'
                      muted={notePlaying && !isSelected}
                      reviewer={person}
                    />
                  }
                  end={note.end}
                  label={`${note.reviewer}'s note on verse ${note.verse}`}
                  lane={laneOf[note.id]}
                  onClick={() => dispatch({ type: 'select', id: note.id })}
                  recording={isSelected && recording}
                  resolved={isClosed(state.states[note.id])}
                  selected={isSelected}
                  start={note.start}
                />
              );
            })}
          </Waveform>
        </div>
      </div>

      <div className='flex flex-1 justify-center gap-8 px-8 py-6'>
        <div
          className='relative grid max-w-4xl flex-1 grid-cols-[1fr_1fr_3.5rem] gap-x-8'
          ref={rowsRef}
        >
          <div className='col-span-3 grid grid-cols-subgrid pb-3'>
            <div aria-label='Left column' className='flex gap-4 text-overline' role='group'>
              {(['source', 'back'] as const).map(kind => (
                <button
                  key={kind}
                  aria-pressed={source === kind}
                  className={cn(
                    'cursor-pointer pb-1 outline-none focus-visible:ring-2 focus-visible:ring-tone-ink',
                    source === kind
                      ? 'text-fg-primary shadow-[inset_0_-1.5px_0_currentColor]'
                      : 'text-fg-secondary hover:text-fg-primary'
                  )}
                  onClick={() => setSource(kind)}
                  type='button'
                >
                  {kind === 'source' ? 'BSB source' : 'Back translation'}
                </button>
              ))}
            </div>
            <span className='text-overline text-fg-secondary'>
              {review.language} · {review.draft}
            </span>
          </div>

          {review.verses.map(verse => {
            const onRow = selected?.verse === verse.number;
            const sourceDimmed = following ? verse !== current : !!selected && !onRow;
            const verseNotes = notes.filter(note => note.verse === verse.number);
            return (
              <div
                key={verse.number}
                className='col-span-3 -mx-3 grid grid-cols-subgrid px-3 py-2 text-reading'
                data-verse={verse.number}
              >
                <Verse dimmed={sourceDimmed} lang='en' number={verse.number}>
                  {source === 'source' ? verse.source : verse.backTranslation}
                </Verse>
                <Verse dimmed={following && verse !== current} lang='es' number={verse.number}>
                  {verse.segments.map(([text, ids = []], i, segments) => {
                    const visible = (at: number) =>
                      (segments[at]?.[1] ?? []).filter(id => notes.some(note => note.id === id));
                    const shown = visible(i);
                    if (shown.length === 0) return <React.Fragment key={i}>{text}</React.Fragment>;
                    const open = shown.filter(id => !isClosed(state.states[id]));
                    const on = !!state.selected && shown.includes(state.selected);
                    return (
                      <VerseMark
                        key={i}
                        count={open.length}
                        joinEnd={visible(i + 1).length > 0}
                        joinStart={visible(i - 1).length > 0}
                        onSelect={() => {
                          const at = shown.indexOf(state.selected ?? '');
                          dispatch({ type: 'select', id: shown[(at + 1) % shown.length]! });
                        }}
                        playing={on && state.phase === 'note'}
                        recording={on && recording}
                        resolved={open.length === 0}
                        selected={on}
                      >
                        {text}
                      </VerseMark>
                    );
                  })}
                </Verse>
                <div className='flex flex-wrap content-start gap-1 pt-2'>
                  {verseNotes.map(note => (
                    <button
                      key={note.id}
                      aria-label={`${note.reviewer}'s note`}
                      aria-pressed={note.id === state.selected}
                      className={cn(
                        'flex cursor-pointer rounded-full transition-[opacity,box-shadow] duration-release ease-standard outline-none focus-visible:ring-2 focus-visible:ring-tone-ink',
                        isClosed(state.states[note.id]) &&
                          note.id !== state.selected &&
                          'opacity-45',
                        note.id === state.selected &&
                          'ring-2 ring-tone ring-offset-2 ring-offset-bg-default'
                      )}
                      onClick={() => dispatch({ type: 'select', id: note.id })}
                      type='button'
                    >
                      <ReviewerAvatar
                        muted={notePlaying && note.id !== state.selected}
                        reviewer={reviewer(note.reviewer)}
                      />
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <aside aria-label='Note' className='relative hidden w-72 shrink-0 lg:block'>
          {selected && (
            <NoteCard
              aria-label={`${selected.reviewer}'s note`}
              className='absolute inset-x-0 transition-[top] duration-release ease-standard'
              style={{ top: cardTop + 36 }}
            >
              <NoteCardHeader
                author={selected.reviewer}
                avatar={<ReviewerAvatar reviewer={reviewer(selected.reviewer)} />}
                closeLabel='Close note'
                meta={`V${selected.verse} · ${formatTime(selected.start)}–${formatTime(selected.end)}`}
                onClose={() => dispatch({ type: 'deselect' })}
                status={statusLabel(state.states[selected.id], drafter)}
                statusEmphasis={['new', 'for-drafter'].includes(state.states[selected.id] ?? '')}
              />
              <AudioClip
                bars={selected.bars}
                duration={selected.duration}
                onPlayingChange={() => dispatch({ type: 'play-note', id: selected.id })}
                pauseLabel='Stop'
                playing={notePlaying}
                playLabel={`Play ${selected.reviewer}'s note in context`}
                progress={state.phase === 'note' ? state.noteTime / selected.duration : 0}
              />
              <NoteCardCaption>
                {state.phase === 'context'
                  ? `Playing the take · ${formatTime(state.position)}`
                  : state.phase === 'note'
                    ? `Playing ${selected.reviewer}’s note · ${formatTime(state.noteTime)}`
                    : `Plays from ${formatTime(Math.max(0, selected.start - LEAD_IN))} in context, then the note`}
              </NoteCardCaption>
              <NoteCardTranscript lang='es'>{selected.transcript}</NoteCardTranscript>
              <NoteCardTranslation>{selected.translation}</NoteCardTranslation>
              {(state.replies[selected.id] ?? []).map((reply, i) => (
                <div key={i} className='flex flex-col gap-1'>
                  <span className='text-meta text-fg-secondary'>Your reply</span>
                  <AudioClip
                    bars={reply.bars}
                    duration={reply.duration}
                    pauseLabel='Pause'
                    playLabel='Play your reply'
                    size='sm'
                  />
                </div>
              ))}
              {state.phase === 'recording' && (
                <div className='flex items-center gap-2 text-meta text-fg-secondary'>
                  <span
                    aria-hidden
                    className='size-2 rounded-full bg-accent-record motion-safe:animate-pulse'
                  />
                  <span className='tabular-nums'>Recording · {formatTime(state.recordTime)}</span>
                  <WaveformBars
                    bars={state.recordBars.slice(-26)}
                    className='h-4 min-w-0 flex-1'
                    progress={1}
                  />
                </div>
              )}
              <NoteCardActions>
                <Button
                  onClick={() => dispatch({ type: 'reply', id: selected.id })}
                  size='sm'
                  variant='outline'
                >
                  {state.phase === 'recording' && (
                    <StopIcon
                      className='text-accent-record motion-safe:animate-pulse'
                      weight='fill'
                    />
                  )}
                  {state.phase === 'recording' ? `Stop ${formatTime(state.recordTime)}` : 'Reply'}
                </Button>
                <Button
                  aria-pressed={state.states[selected.id] === 'resolved'}
                  onClick={() => dispatch({ type: 'resolve', id: selected.id })}
                  size='sm'
                  variant={state.states[selected.id] === 'resolved' ? 'soft' : 'outline'}
                >
                  {state.states[selected.id] === 'resolved' ? 'Resolved' : 'Resolve'}
                </Button>
                <Button
                  aria-pressed={state.states[selected.id] === 'for-drafter'}
                  disabled={state.states[selected.id] === 'sent'}
                  onClick={() => dispatch({ type: 'for-drafter', id: selected.id })}
                  size='sm'
                  variant={state.states[selected.id] === 'for-drafter' ? 'soft' : 'outline'}
                >
                  {state.states[selected.id] === 'for-drafter'
                    ? `Marked for ${drafter}`
                    : state.states[selected.id] === 'sent'
                      ? 'Sent'
                      : `For ${drafter}`}
                </Button>
              </NoteCardActions>
              <NoteCardFooter
                onNext={() => dispatch({ type: 'step', by: 1 })}
                onPrevious={() => dispatch({ type: 'step', by: -1 })}
                position={`Note ${notes.findIndex(note => note.id === selected.id) + 1} of ${notes.length}`}
              />
            </NoteCard>
          )}
        </aside>
      </div>
    </div>
  );
}

export function PassageReview() {
  const [index, setIndex] = React.useState(
    passages.findIndex(passage => passage.reference === '14:22–25')
  );
  const passage = passages[index] ?? passages[0]!;
  const review = reviews[passage.reference];
  const previous = passages[index - 1];
  const next = passages[index + 1];

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (isTyping(event.target)) return;
      if (event.key === '[') setIndex(at => Math.max(0, at - 1));
      if (event.key === ']') setIndex(at => Math.min(passages.length - 1, at + 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <FluentScope data-mode='hardware'>
      <div className='flex h-dvh flex-col bg-bg-default text-fg-primary'>
        <div className='flex items-center gap-3 bg-surface-inverse px-4 py-1.5 text-meta text-fg-on-inverse'>
          <Link className='inline-flex items-center gap-1.5 hover:underline' href='/docs'>
            <ArrowLeftIcon className='size-3.5 rtl:-scale-x-100' />
            Docs
          </Link>
          <span className='opacity-70'>
            Example: reviewing community notes on a passage, built only from the kit.
          </span>
          <Link className='ms-auto hover:underline' href='/examples/project'>
            Book example
          </Link>
        </div>
        <AppShell className='h-auto min-h-0 flex-1'>
          <PassageSidebar />
          <AppShellBody>
            <AppShellHeader>
              <SidebarTrigger label='Show sidebar' />
              <Breadcrumb aria-label='Breadcrumb'>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink href='#'>Projects</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink href='#'>Living Water Initiative</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink href='#'>The Gospels</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>Mark {passage.reference}</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
              <PassagePager
                className='ms-auto'
                next={next?.reference}
                nextLabel={next ? `Next: ${next.title}` : 'Next passage'}
                onNext={() => setIndex(at => at + 1)}
                onPrevious={() => setIndex(at => at - 1)}
                position={index + 1}
                positionLabel={`Passage ${index + 1} of ${passages.length}`}
                previous={previous?.reference}
                previousLabel={previous ? `Previous: ${previous.title}` : 'Previous passage'}
                total={passages.length}
              />
            </AppShellHeader>
            <AppShellMain>
              {review ? (
                <PassageReviewBody key={passage.reference} passage={passage} review={review} />
              ) : (
                <Waiting passage={passage} />
              )}
            </AppShellMain>
          </AppShellBody>
        </AppShell>
      </div>
      <Toaster />
    </FluentScope>
  );
}
