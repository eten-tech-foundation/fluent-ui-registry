'use client';

import { MobileScreen } from '@/components/prototype/mobile/screen';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { AttentionCard } from '@/registry/web/ui/attention-card';
import { PassageCover } from '@/registry/web/ui/cover';

import { chapter, joseph, passages, project } from '../data';
import { Books, HomeHeader, SendStatus, useCanSend, useQueuedSend, useStageLabel } from '../parts';

const current = passages.find(p => p.current)!;

export function HomeScreen() {
  const { state } = useProto();
  useQueuedSend();
  const ready = useCanSend();
  const stage = useStageLabel();
  return (
    <MobileScreen
      className='flex flex-col gap-7'
      header={<HomeHeader initials={joseph.initials} name={joseph.name} />}
    >
      {ready ? (
        <ProtoLink link='home.send'>
          <AttentionCard
            actionLabel='Send to Peer Check'
            eyebrow='Ready to send'
            title={`${chapter.name} is recorded`}
          />
        </ProtoLink>
      ) : (
        <SendStatus />
      )}
      <section className='flex flex-col gap-3'>
        <h2 className='text-overline text-fg-secondary'>Next up</h2>
        <ProtoLink link='home.next-up'>
          <PassageCover
            asChild
            eyebrow={chapter.name}
            groupSeed='mark-14'
            heading={current.heading}
            meta={`${stage} · ${project.milestone}`}
            progress={state.recorded === true ? 1 : 0.8}
            seed='mark-14-17'
            title={current.title}
          >
            <button className='w-40' type='button' />
          </PassageCover>
        </ProtoLink>
      </section>
      <Books link='home.book' />
    </MobileScreen>
  );
}
