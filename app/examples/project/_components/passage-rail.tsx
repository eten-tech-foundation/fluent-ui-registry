'use client';

import { ArrowSquareOutIcon, LockSimpleIcon, UserPlusIcon } from '@phosphor-icons/react';
import Link from 'next/link';
import * as React from 'react';

import { fillsTotal } from '@/registry/web/lib/workflow';
import { AudioClip } from '@/registry/web/ui/audio-clip';
import { Button } from '@/registry/web/ui/button';
import { CoverFace } from '@/registry/web/ui/cover';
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
  passageRing,
  passageRange,
  passageStage,
  peerCheckerLocked,
  verseRange,
} from './data';
import { REVIEW_CHAPTER } from './project-overview';

/** A recording's length in this example: about ten seconds a verse. */
const SECONDS_PER_VERSE = 10;
const BAR_COUNT = 48;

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

/** Plays the take in this example: a clock, since there's no audio behind it. */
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
          <LockSimpleIcon aria-label='Set' className='size-3.5 text-fg-secondary' role='img' />
        ) : null}
      </dd>
    </>
  );
}

/**
 * The book tab's aside: the passage you picked, its recording, and its chapter's people. Picking
 * another cover swaps it in place.
 */
export function PassageRail({
  chapter,
  passage,
  onAssign,
  onChapter,
}: {
  chapter: Chapter;
  passage: Passage;
  onAssign: (chapter: Chapter) => void;
  onChapter: (chapter: Chapter) => void;
}) {
  const fills = passageFills(chapter, passage);
  const line = passageLine(chapter, passage);
  const reference = `${chapter.book} ${passageRange(chapter, passage)}`;
  const seed = `${chapter.id}-${passage.start}`;
  const duration = passage.recorded * SECONDS_PER_VERSE;
  const playback = usePlayback(Math.max(1, duration));
  const toReview = chapter.id === REVIEW_CHAPTER && (passage.notes ?? 0) > 0;

  return (
    <>
      <CoverFace
        badge={<StageRing label={line} {...passageRing(chapter, passage)} />}
        eyebrow={chapterName(chapter)}
        groupSeed={chapter.book}
        heading={verseRange(passage)}
        progress={fillsTotal(fills)}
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

      {toReview ? (
        <Button variant='solid' asChild>
          <Link href='/examples/passage'>
            Review {passage.notes} {passage.notes === 1 ? 'note' : 'notes'}
          </Link>
        </Button>
      ) : (
        <Button variant='outline' onClick={() => toast(`Opening ${reference} in the editor`)}>
          <ArrowSquareOutIcon />
          Open passage
        </Button>
      )}

      <section className='flex flex-col gap-3 border-t border-border-subtle pt-4'>
        <div className='flex items-center justify-between gap-2'>
          <h3 className='flex'>
            <span className='text-overline text-fg-secondary'>{chapterName(chapter)}</span>
          </h3>
          <Button className='-me-3.5' size='sm' variant='ghost' onClick={() => onChapter(chapter)}>
            Chapter details
          </Button>
        </div>
        <dl className='grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-body-sm'>
          <Credit initials={chapter.drafter} locked={drafterLocked(chapter)} role='Drafter' />
          <Credit
            initials={chapter.peerChecker}
            locked={peerCheckerLocked(chapter)}
            role='Peer checker'
          />
        </dl>
        {!peerCheckerLocked(chapter) ? (
          <Button className='self-start' size='sm' variant='soft' onClick={() => onAssign(chapter)}>
            <UserPlusIcon />
            {isAssigned(chapter) ? 'Change people' : 'Assign'}
          </Button>
        ) : null}
      </section>
    </>
  );
}
