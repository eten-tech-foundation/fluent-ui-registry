'use client';

import { CaretLeftIcon, CaretRightIcon, LockSimpleIcon, XIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { fillsTotal } from '@/registry/web/lib/workflow';
import { AudioClip } from '@/registry/web/ui/audio-clip';
import { Button } from '@/registry/web/ui/button';
import { CoverFace } from '@/registry/web/ui/cover';
import { IconButton } from '@/registry/web/ui/icon-button';
import { PassagePager } from '@/registry/web/ui/passage-pager';
import { StageLabel } from '@/registry/web/ui/stage-label';
import { StageRing } from '@/registry/web/ui/stage-ring';
import { toast } from '@/registry/web/ui/toaster';

import {
  type Chapter,
  chapterName,
  drafterLocked,
  isAssigned,
  memberName,
  type Passage,
  passageFills,
  passageLine,
  passageRange,
  passageRing,
  passageStage,
  passageVerses,
  peerCheckerLocked,
  statusLabels,
  verseRange,
} from '../data';
import { ChapterThumb, passageKey } from './book';
import { pageForStatus } from './stage-data';
import type { Display } from './use-project';

/** A recording's length in this prototype: about ten seconds a verse. */
const SECONDS_PER_VERSE = 10;
const BAR_COUNT = 48;
/** The chapter the stage pages follow. */
const STORY = 'mar-14';

/** Opens Mark 14's stage page once it's assigned. Other chapters say why they don't open. */
function useOpenChapter(chapter: Chapter) {
  const { setState } = useProto();
  const allowed = chapter.id === STORY && isAssigned(chapter);
  const onClick = (event: React.MouseEvent) => {
    if (allowed) {
      setState({ page: pageForStatus(chapter.status) });
      return;
    }
    event.preventDefault();
    toast(
      chapter.id === STORY
        ? 'Assign Mark 14 to start it'
        : 'This prototype follows Mark 14 through its stages'
    );
  };
  return { allowed, onClick };
}

/** Passages listed in the chapter rail before "more". */
const LISTED = 4;

/** Stands in for the take's waveform: the same passage always draws the same bars. */
function barsFor(seed: string): number[] {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return Array.from({ length: BAR_COUNT }, (_, i) => {
    hash = (hash * 1103515245 + 12345) >>> 0;
    const swell = 0.55 + 0.45 * Math.sin((i / BAR_COUNT) * Math.PI);
    return Math.max(0.15, ((hash % 1000) / 1000) * swell);
  });
}

/** Plays the take: a clock, since there's no audio behind it. */
function usePlayback(duration: number) {
  const [playing, setPlaying] = React.useState(false);
  const [elapsed, setElapsed] = React.useState(0);
  const resumeAt = React.useRef(0);
  React.useEffect(() => {
    if (!playing) return;
    const started = performance.now() - resumeAt.current * 1000;
    const timer = window.setInterval(() => {
      const next = (performance.now() - started) / 1000;
      resumeAt.current = next >= duration ? 0 : next;
      setElapsed(resumeAt.current);
      if (next >= duration) setPlaying(false);
    }, 100);
    return () => window.clearInterval(timer);
  }, [playing, duration]);
  return { playing, setPlaying, progress: elapsed / duration };
}

/** The floating card beside the book. It stays in view while the book scrolls. */
export function RailCard({ children }: { children: React.ReactNode }) {
  return (
    <aside
      aria-label='Details'
      className='sticky top-20 flex max-h-[calc(100dvh-6rem)] flex-col gap-5 self-start overflow-y-auto rounded-card bg-surface-raised p-5 shadow-floating'
    >
      {children}
    </aside>
  );
}

function People({ chapter }: { chapter: Chapter }) {
  return (
    <dl className='grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-body-sm'>
      <Credit initials={chapter.drafter} locked={drafterLocked(chapter)} role='Drafter' />
      <Credit
        initials={chapter.peerChecker}
        locked={peerCheckerLocked(chapter)}
        role='Peer checker'
      />
    </dl>
  );
}

function Credit({
  role,
  initials,
  locked,
}: {
  role: string;
  initials: string | undefined;
  locked: boolean;
}) {
  return (
    <>
      <dt className='text-fg-secondary'>{role}</dt>
      <dd className='flex items-center justify-end gap-1.5 text-end'>
        {initials ? memberName(initials) : <span className='text-fg-secondary'>No one yet</span>}
        {locked ? (
          <LockSimpleIcon aria-label='Locked' className='size-3.5 text-fg-secondary' role='img' />
        ) : null}
      </dd>
    </>
  );
}

/** Opens Assign for this chapter. Only a manager sees it. */
function AssignButton({
  chapter,
  onAssign,
  children,
  variant = 'outline',
}: {
  chapter: Chapter;
  onAssign: (ids: string[]) => void;
  children: React.ReactNode;
  variant?: 'inverse' | 'outline';
}) {
  return (
    <ProtoLink link='milestone.assign' onClick={() => onAssign([chapter.id])}>
      <Button className='self-start' size='sm' variant={variant}>
        {children}
      </Button>
    </ProtoLink>
  );
}

/** The chapter in the rail: its cover, stage, people, and passages. Key it by chapter. */
export function ChapterRail({
  chapter,
  display,
  manager,
  onRail,
  onAssign,
}: {
  chapter: Chapter;
  display: Display;
  manager: boolean;
  onRail: (rail: string) => void;
  onAssign: (ids: string[]) => void;
}) {
  const [all, setAll] = React.useState(false);
  const openChapter = useOpenChapter(chapter);
  const listed = all ? chapter.passages : chapter.passages.slice(0, LISTED);
  const more = chapter.passages.length - listed.length;

  return (
    <RailCard>
      <div className='flex items-center justify-between'>
        <span className='text-overline text-fg-secondary'>Chapter</span>
        <IconButton
          className='-me-2'
          label='Close'
          size='sm'
          variant='ghost'
          onClick={() => onRail('')}
        >
          <XIcon />
        </IconButton>
      </div>
      <div className='flex items-center gap-4'>
        <ChapterThumb chapter={chapter} className='w-16' />
        <div className='flex min-w-0 flex-col gap-1'>
          <h2 className='text-title'>
            <ProtoLink link='milestone.chapter' when={openChapter.allowed}>
              <button
                className='flex cursor-pointer items-center gap-1 rounded-control text-start outline-none hover:underline focus-visible:ring-2 focus-visible:ring-tone-ink'
                type='button'
                onClick={openChapter.onClick}
              >
                {chapterName(chapter)}
                <CaretRightIcon aria-hidden className='size-4 text-fg-secondary' />
              </button>
            </ProtoLink>
          </h2>
          <span className='text-meta text-fg-secondary'>{chapter.verses} verses</span>
          <StageLabel stage={chapter.status}>{statusLabels[chapter.status]}</StageLabel>
        </div>
      </div>

      {!isAssigned(chapter) ? (
        <div className='flex flex-col gap-3 rounded-box bg-surface-default p-4'>
          <div className='flex flex-col gap-1'>
            <span className='text-label'>Assign it to start</span>
            <span className='text-body-sm text-fg-secondary'>
              It needs a drafter and a peer checker before work can begin.
            </span>
          </div>
          {manager ? (
            <AssignButton chapter={chapter} variant='inverse' onAssign={onAssign}>
              Assign people
            </AssignButton>
          ) : null}
        </div>
      ) : (
        <section className='flex flex-col gap-3 border-t border-border-subtle pt-4'>
          <span className='text-overline text-fg-secondary'>People</span>
          <People chapter={chapter} />
          {manager && !peerCheckerLocked(chapter) ? (
            <AssignButton chapter={chapter} onAssign={onAssign}>
              Change people
            </AssignButton>
          ) : null}
        </section>
      )}

      {display === 'pericope' ? (
        <section className='flex flex-col gap-1 border-t border-border-subtle pt-4'>
          <span className='pb-2 text-overline text-fg-secondary'>
            Passages · {chapter.passages.length}
          </span>
          <ul className='-mx-2 flex flex-col'>
            {listed.map(passage => (
              <li key={passage.start}>
                <button
                  className='flex w-full cursor-pointer items-center gap-3 rounded-box px-2 py-2 text-start outline-none hover:bg-surface-default focus-visible:ring-2 focus-visible:ring-tone-ink'
                  type='button'
                  onClick={() => onRail(passageKey(chapter, passage))}
                >
                  <span className='block w-10 shrink-0'>
                    <CoverFace
                      eyebrow={null}
                      groupSeed={chapter.book}
                      heading={verseRange(passage)}
                      progress={fillsTotal(passageFills(chapter, passage))}
                      seed={passageKey(chapter, passage)}
                    />
                  </span>
                  <span className='flex min-w-0 flex-1 flex-col'>
                    <span className='truncate text-label'>
                      {passage.title ?? passageRange(chapter, passage)}
                    </span>
                    <span className='text-meta text-fg-secondary'>
                      {passageRange(chapter, passage)} · {passage.recorded} of{' '}
                      {passageVerses(passage)} verses
                    </span>
                  </span>
                  <CaretRightIcon aria-hidden className='size-4 shrink-0 text-fg-secondary' />
                </button>
              </li>
            ))}
          </ul>
          {more > 0 ? (
            <Button className='self-start' size='sm' variant='ghost' onClick={() => setAll(true)}>
              {more} more {more === 1 ? 'passage' : 'passages'}
            </Button>
          ) : null}
        </section>
      ) : null}
    </RailCard>
  );
}

/** One passage in the rail: its cover, recording, where it goes next, and its chapter's people. */
export function PassageRail({
  chapter,
  passage,
  onRail,
}: {
  chapter: Chapter;
  passage: Passage;
  onRail: (rail: string) => void;
}) {
  const line = passageLine(chapter, passage);
  const openChapter = useOpenChapter(chapter);
  const reference = `${chapter.book} ${passageRange(chapter, passage)}`;
  const seed = passageKey(chapter, passage);
  const duration = passage.recorded * SECONDS_PER_VERSE;
  const playback = usePlayback(Math.max(1, duration));
  const index = chapter.passages.indexOf(passage);
  const previous = chapter.passages[index - 1];
  const next = chapter.passages[index + 1];
  const notes = passage.notes ?? 0;

  return (
    <RailCard>
      <div className='flex items-center justify-between'>
        <Button className='-ms-3' size='sm' variant='ghost' onClick={() => onRail(chapter.id)}>
          <CaretLeftIcon />
          {chapterName(chapter)}
        </Button>
        <IconButton
          className='-me-2'
          label='Close'
          size='sm'
          variant='ghost'
          onClick={() => onRail('')}
        >
          <XIcon />
        </IconButton>
      </div>
      <CoverFace
        badge={<StageRing {...passageRing(chapter, passage)} />}
        eyebrow={chapterName(chapter)}
        groupSeed={chapter.book}
        heading={verseRange(passage)}
        progress={fillsTotal(passageFills(chapter, passage))}
        seed={seed}
      />
      <div className='flex flex-col gap-1'>
        <h2 className='text-title'>{passage.title ?? reference}</h2>
        {passage.title ? <span className='text-meta text-fg-secondary'>{reference}</span> : null}
        <StageLabel stage={passageStage(chapter, passage)}>{line}</StageLabel>
      </div>

      {passage.recorded > 0 ? (
        <AudioClip
          bars={barsFor(seed)}
          duration={duration}
          pauseLabel='Pause'
          playing={playback.playing}
          playLabel={`Play ${reference}`}
          progress={playback.progress}
          onPlayingChange={playback.setPlaying}
        />
      ) : (
        <p className='text-body-sm text-fg-secondary'>Nothing recorded yet.</p>
      )}

      <div className='flex flex-col gap-2'>
        <ProtoLink link='milestone.chapter' when={openChapter.allowed}>
          <Button variant={notes > 0 ? 'inverse' : 'outline'} onClick={openChapter.onClick}>
            {notes > 0 ? `Review ${notes} ${notes === 1 ? 'note' : 'notes'}` : 'Open passage'}
          </Button>
        </ProtoLink>
        {notes > 0 ? (
          <span className='text-meta text-fg-secondary'>
            Opens the passage in Community review.
          </span>
        ) : null}
      </div>

      <section className='flex flex-col gap-3 border-t border-border-subtle pt-4'>
        <div className='flex items-center justify-between gap-2'>
          <span className='text-overline text-fg-secondary'>{chapterName(chapter)}</span>
          <Button className='-me-3' size='sm' variant='ghost' onClick={() => onRail(chapter.id)}>
            Chapter details
          </Button>
        </div>
        <People chapter={chapter} />
      </section>

      <PassagePager
        next={next ? passageRange(chapter, next) : undefined}
        nextLabel='Next passage'
        position={index + 1}
        positionLabel={`Passage ${index + 1} of ${chapter.passages.length}`}
        previous={previous ? passageRange(chapter, previous) : undefined}
        previousLabel='Previous passage'
        total={chapter.passages.length}
        onNext={next ? () => onRail(passageKey(chapter, next)) : undefined}
        onPrevious={previous ? () => onRail(passageKey(chapter, previous)) : undefined}
      />
    </RailCard>
  );
}
