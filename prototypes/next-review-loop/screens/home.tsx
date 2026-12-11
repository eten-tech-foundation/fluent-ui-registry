'use client';

import { ArrowRightIcon, ChatsCircleIcon } from '@phosphor-icons/react';

import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { AttentionCard } from '@/registry/web/ui/attention-card';
import { CoverFace } from '@/registry/web/ui/cover';

import { chapter, joseph, passages, project, verseCount, versesOf } from '../data';
import {
  HomeShell,
  SendStatus,
  TileRing,
  useCanSend,
  useQueuedSend,
  useStageLabel,
} from '../parts';

const current = passages.find(p => p.current)!;

/** Joseph's Home: Send once Mark 14 is recorded (Q29), his books, then Next up. */
export function HomeScreen() {
  const { state } = useProto();
  useQueuedSend();
  const ready = useCanSend();
  const stage = useStageLabel();
  const recorded = state.recorded === true;
  const status = `${stage} · ${project.milestone}`;
  const action = recorded ? 'Start recording' : 'Keep recording';

  const attention = ready ? (
    <ProtoLink link='home.send'>
      <AttentionCard
        eyebrow='Ready to send'
        icon={<ChatsCircleIcon weight='fill' />}
        stage='peer_check'
        title={`Send ${chapter.name} to your peers`}
      />
    </ProtoLink>
  ) : (
    <SendStatus />
  );

  return (
    <HomeShell attention={attention} bookLink='home.book' person={joseph}>
      <section>
        <h2 className='px-5 pt-6 pb-3 text-title text-fg-primary'>Next up</h2>
        <ProtoLink link='home.next-up'>
          <button
            aria-label={`${current.title}, ${current.reference}, ${status}. ${action}.`}
            className='mx-5 flex w-[calc(100%-40px)] cursor-pointer gap-4 rounded-[16px] bg-surface-default p-3 text-start outline-none focus-visible:ring-2 focus-visible:ring-tone-ink active:opacity-70'
            type='button'
          >
            <CoverFace
              badge={
                <TileRing done={recorded ? verseCount(current) : 0} total={verseCount(current)} />
              }
              className='w-30 shrink-0'
              eyebrow={chapter.name}
              groupSeed={chapter.book}
              heading={versesOf(current)}
              progress={recorded ? 1 : 0}
              seed={current.reference}
            />
            <span className='flex min-w-0 flex-1 flex-col justify-center gap-0.5'>
              <span className='line-clamp-2 text-body text-fg-primary'>{current.title}</span>
              <span className='line-clamp-2 text-meta text-fg-secondary'>{status}</span>
              <span className='flex items-center gap-1 pt-2 text-label text-accent-primary'>
                {action}
                <ArrowRightIcon className='size-5 rtl:-scale-x-100' />
              </span>
            </span>
          </button>
        </ProtoLink>
      </section>
    </HomeShell>
  );
}
