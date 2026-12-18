'use client';

import { ArrowSquareOutIcon, LockSimpleIcon, UserPlusIcon } from '@phosphor-icons/react';

import { Avatar, AvatarFallback } from '@/registry/web/ui/avatar';
import { Badge } from '@/registry/web/ui/badge';
import { Button } from '@/registry/web/ui/button';
import { Separator } from '@/registry/web/ui/separator';
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/registry/web/ui/sheet';
import { StageRing } from '@/registry/web/ui/stage-ring';
import { toast } from '@/registry/web/ui/toaster';

import {
  type Chapter,
  chapterName,
  drafterLocked,
  fillsOf,
  firstName,
  isAssigned,
  isStalled,
  memberName,
  nextAction,
  passageLine,
  passageRange,
  peerCheckerLocked,
  progressLine,
} from './data';

/** What moves the chapter on, and who does it. Stages only advance from the editor. */
function nextStep(chapter: Chapter): { title: string; detail: string } {
  const action = nextAction[chapter.status];
  if (chapter.status === 'complete')
    return { title: 'Complete', detail: 'It exports with the book.' };
  if (!isAssigned(chapter))
    return {
      title: 'Assign it to start',
      detail: 'It needs a drafter and a peer checker.',
    };
  if (chapter.status === 'not_started')
    return {
      title: 'Waiting to start',
      detail: `${firstName(chapter.drafter)} hasn’t opened it yet.`,
    };
  if (chapter.status === 'draft') {
    const left = chapter.verses - chapter.versesDone;
    return {
      title: `Next: ${action}`,
      detail:
        left > 0
          ? `${firstName(chapter.drafter)} can send it once every verse has text. ${left} to go.`
          : `${firstName(chapter.drafter)} can send it now.`,
    };
  }
  if (chapter.status === 'peer_check')
    return {
      title: `Next: ${action}`,
      detail: `${firstName(chapter.peerChecker)} sends it from the editor.`,
    };
  return { title: `Next: ${action}`, detail: 'Sent from the editor when this check is done.' };
}

function Person({
  role,
  initials,
  locked,
}: {
  role: string;
  initials: string | undefined;
  locked: boolean;
}) {
  return (
    <div className='flex items-center gap-3'>
      <Avatar size='sm'>
        <AvatarFallback>{initials ?? '?'}</AvatarFallback>
      </Avatar>
      <div className='flex min-w-0 flex-1 flex-col'>
        <span className='text-label'>{initials ? memberName(initials) : 'No one yet'}</span>
        <span className='text-meta text-fg-secondary'>{role}</span>
      </div>
      {locked ? (
        <span className='inline-flex items-center gap-1 text-meta text-fg-secondary'>
          <LockSimpleIcon aria-hidden className='size-3.5' />
          Set
        </span>
      ) : null}
    </div>
  );
}

export function ChapterSheet({
  chapter,
  onClose,
  onAssign,
}: {
  chapter: Chapter | undefined;
  onClose: () => void;
  onAssign: (chapter: Chapter) => void;
}) {
  const step = chapter ? nextStep(chapter) : undefined;

  return (
    <Sheet open={chapter !== undefined} onOpenChange={open => (open ? undefined : onClose())}>
      <SheetContent closeLabel='Close'>
        {chapter && step ? (
          <>
            <SheetHeader>
              <p className='text-overline text-fg-secondary'>Chapter</p>
              <SheetTitle>{chapterName(chapter)}</SheetTitle>
              <SheetDescription>
                {chapter.verses} verses · {chapter.passages.length}{' '}
                {chapter.passages.length === 1 ? 'passage' : 'passages'} · Updated {chapter.updated}
              </SheetDescription>
            </SheetHeader>
            <SheetBody className='flex flex-col gap-6'>
              <section className='flex flex-col gap-3'>
                <div className='flex items-center gap-3'>
                  <StageRing
                    className='text-tone-ink'
                    fills={fillsOf(chapter)}
                    kind='stage'
                    label={progressLine(chapter)}
                    size='md'
                  />
                  <span className='text-title'>{progressLine(chapter)}</span>
                </div>
                <div className='flex flex-wrap gap-2'>
                  {isStalled(chapter) ? (
                    <Badge tone='warning'>No activity in {chapter.idleDays} days</Badge>
                  ) : null}
                  {chapter.uploadPending ? (
                    <Badge variant='outline'>Upload pending on a phone</Badge>
                  ) : null}
                </div>
                <div className='flex flex-col gap-1 rounded-box bg-surface-default p-4'>
                  <span className='text-label'>{step.title}</span>
                  <span className='text-body-sm text-fg-secondary'>{step.detail}</span>
                </div>
              </section>

              <section className='flex flex-col gap-3'>
                <div className='flex items-center justify-between'>
                  <h3 className='flex'>
                    <span className='text-overline text-fg-secondary'>People</span>
                  </h3>
                  {!peerCheckerLocked(chapter) ? (
                    <Button size='sm' variant='soft' onClick={() => onAssign(chapter)}>
                      <UserPlusIcon />
                      {isAssigned(chapter) ? 'Change' : 'Assign'}
                    </Button>
                  ) : null}
                </div>
                <Person initials={chapter.drafter} locked={drafterLocked(chapter)} role='Drafter' />
                <Person
                  initials={chapter.peerChecker}
                  locked={peerCheckerLocked(chapter)}
                  role='Peer checker'
                />
              </section>

              <Separator />

              <section className='flex flex-col gap-1'>
                <h3 className='flex pb-2'>
                  <span className='text-overline text-fg-secondary'>Passages</span>
                </h3>
                {chapter.passages.map(passage => (
                  <div
                    key={passage.start}
                    className='flex items-baseline gap-3 rounded-control px-2 py-1.5'
                  >
                    <span className='w-16 shrink-0 text-meta whitespace-nowrap text-fg-secondary tabular-nums'>
                      {passageRange(chapter, passage)}
                    </span>
                    <span className='min-w-0 flex-1 truncate text-body-sm'>
                      {passage.title ?? chapterName(chapter)}
                    </span>
                    <span className='shrink-0 text-meta text-fg-secondary'>
                      {passageLine(chapter, passage)}
                    </span>
                  </div>
                ))}
              </section>
            </SheetBody>
            <SheetFooter>
              <SheetClose asChild>
                <Button variant='ghost'>Close</Button>
              </SheetClose>
              <Button
                variant='solid'
                disabled={chapter.status === 'not_started' && !isAssigned(chapter)}
                onClick={() => toast(`Opening ${chapterName(chapter)} in the editor`)}
              >
                <ArrowSquareOutIcon />
                Open in editor
              </Button>
            </SheetFooter>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
