'use client';

import {
  BackButton,
  CoverRing,
  NextHeader,
  NextScreen,
  SyncCloud,
} from '@/components/prototype/mobile/next-skin';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { PassageCover } from '@/registry/web/ui/cover';
import { IconButton } from '@/registry/web/ui/icon-button';

import { chapter, type Passage, passages, project, versesOf } from '../data';
import { SendStatus, useCanSend, useQueuedSend, useStageLabel } from '../parts';

function Cover({ passage }: { passage: Passage }) {
  const { state } = useProto();
  const recorded = !passage.current || state.recorded === true ? 1 : 0.6;
  const cover = (
    <PassageCover
      asChild={passage.current}
      badge={<CoverRing value={recorded} />}
      className='w-[47%]'
      eyebrow={chapter.name}
      groupSeed={chapter.book}
      heading={versesOf(passage)}
      progress={recorded}
      seed={passage.reference}
      title={passage.title}
    >
      {passage.current ? <button type='button' /> : null}
    </PassageCover>
  );
  return passage.current ? <ProtoLink link='book.passage'>{cover}</ProtoLink> : cover;
}

/**
 * After Fluent Mobile Next's book page. Send in the chapter's header is this prototype's (Q29):
 * the app sends from the title sheet for now.
 */
export function BookScreen() {
  const { state } = useProto();
  useQueuedSend();
  const canSend = useCanSend();
  const stage = useStageLabel();
  const recorded = passages.length - (state.recorded === true ? 0 : 1);
  return (
    <NextScreen
      header={
        <NextHeader>
          <BackButton />
          <SyncCloud />
        </NextHeader>
      }
    >
      <div className='flex flex-col gap-1 px-5 pt-2 pb-3'>
        <h1 className='text-heading text-fg-primary'>{chapter.book}</h1>
        <p className='text-meta text-fg-secondary'>
          {project.name} · {project.language}
        </p>
        <p className='text-meta text-fg-secondary'>
          {recorded} of {passages.length} pericopes recorded
        </p>
      </div>
      <section className='flex flex-col gap-3 pt-6'>
        <div className='flex items-center gap-3 px-5'>
          <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
            <h2 className='text-title text-fg-primary'>Chapter {chapter.number}</h2>
            <p className='text-meta text-fg-secondary'>{stage} · Yours</p>
          </div>
          {canSend ? (
            <ProtoLink link='book.send'>
              <IconButton
                className='px-5'
                label='Send to Peer Check'
                size='xl'
                text='Send'
                variant='tactile'
              />
            </ProtoLink>
          ) : null}
        </div>
        <SendStatus className='mx-5' />
        <div className='flex flex-wrap justify-between gap-y-5 px-5'>
          {passages.map(passage => (
            <Cover key={passage.reference} passage={passage} />
          ))}
        </div>
      </section>
    </NextScreen>
  );
}
