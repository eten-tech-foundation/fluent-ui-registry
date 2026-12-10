'use client';

import { MobileScreen, ScreenHeader } from '@/components/prototype/mobile/screen';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { Button } from '@/registry/web/ui/button';
import { PassageCover } from '@/registry/web/ui/cover';

import { chapter, type Passage, passages, project } from '../data';
import { SendStatus, useCanSend, useQueuedSend, useStageLabel } from '../parts';

function Cover({ passage }: { passage: Passage }) {
  const { state } = useProto();
  const stage = useStageLabel();
  const recorded = !passage.current || state.recorded === true;
  const meta = stage !== 'Draft' ? stage : recorded ? 'Draft · Recorded' : 'Draft · 3 of 5 verses';
  const cover = (
    <PassageCover
      asChild={passage.current}
      eyebrow={chapter.name}
      groupSeed='mark-14'
      heading={passage.heading}
      meta={meta}
      progress={recorded ? 1 : 0.6}
      seed={passage.reference}
      title={passage.title}
    >
      {passage.current ? <button type='button' /> : undefined}
    </PassageCover>
  );
  return passage.current ? <ProtoLink link='book.passage'>{cover}</ProtoLink> : cover;
}

export function BookScreen() {
  const { state } = useProto();
  useQueuedSend();
  const canSend = useCanSend();
  const recorded = passages.length - (state.recorded === true ? 0 : 1);
  return (
    <MobileScreen
      className='flex flex-col gap-4'
      header={<ScreenHeader eyebrow={project.name} title='Mark' />}
    >
      <div className='flex min-h-11 items-center gap-3'>
        <span className='flex min-w-0 flex-1 flex-col'>
          <h2 className='text-title'>{chapter.name}</h2>
          <span className='text-meta text-fg-secondary'>
            {recorded} of {passages.length} passages recorded
          </span>
        </span>
        {canSend ? (
          <ProtoLink link='book.send'>
            <Button size='sm'>Send</Button>
          </ProtoLink>
        ) : null}
      </div>
      <SendStatus />
      <div className='grid grid-cols-2 gap-x-3 gap-y-5'>
        {passages.map(passage => (
          <Cover key={passage.reference} passage={passage} />
        ))}
      </div>
    </MobileScreen>
  );
}
