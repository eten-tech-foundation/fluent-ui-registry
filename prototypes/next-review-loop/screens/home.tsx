'use client';

import { CaretRightIcon, ChatsCircleIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { cn } from '@/registry/web/lib/cn';
import { AttentionCard } from '@/registry/web/ui/attention-card';
import { CoverFace } from '@/registry/web/ui/cover';

import { chapter, joseph, passages, project, stageLabels, versesOf } from '../data';
import { HomeShell, useQueuedSend, useStageLabel } from '../parts';

const current = passages.find(p => p.current)!;

/**
 * Joseph's Home: Next up, then his books. Once every passage in Mark 14 is recorded, and until it's
 * sent, Q29's Send card sits above Next up as a one-card carousel: full width, as a lone card is on
 * the several-things Home.
 */
export function HomeScreen() {
  const { state } = useProto();
  useQueuedSend();
  const canSend = state.recorded === true && state.send === 'none';
  return (
    <HomeShell bookLink='home.book' person={joseph}>
      {canSend ? (
        <div aria-label='Needs you' className='px-5 pt-4 pb-1.5' role='region'>
          <ProtoLink link='home.send'>
            <AttentionCard
              className='gap-2 p-3 [&_.line-clamp-3]:line-clamp-1'
              eyebrow={`${chapter.name} is recorded`}
              icon={<ChatsCircleIcon weight='fill' />}
              stage='peer_check'
              title={`Send ${chapter.name} to ${stageLabels.peer}`}
            />
          </ProtoLink>
        </div>
      ) : null}
      <NextUp link='home.next-up' />
    </HomeShell>
  );
}

/** Joseph's Next up: the heading and the passage he records next. */
export function NextUp({ link, children }: { link: string; children?: React.ReactNode }) {
  const { state } = useProto();
  const stage = useStageLabel();
  const recorded = state.recorded === true;
  const status = `${stage} · ${project.milestone}`;
  const action = recorded ? 'Start recording' : 'Keep recording';
  return (
    <section>
      <h2 className='px-5 pt-6 pb-3 text-title text-fg-primary'>Next up</h2>
      <ProtoLink link={link}>
        <NextUpCard action={action} recorded={recorded} status={status} />
      </ProtoLink>
      {children}
    </section>
  );
}

/** The round chevron the attention cards end with, so every card on Home opens the same way. */
function Chevron({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-9 shrink-0 items-center justify-center rounded-full bg-bg-default text-fg-primary',
        className
      )}
    >
      <CaretRightIcon className='size-5 rtl:-scale-x-100' weight='bold' />
    </span>
  );
}

/**
 * Next up: the words and the chevron at the start, and the passage's cover at the end, bigger than
 * the card, tilted and cropped by its edges, so the verses read at a glance. It keeps the banners'
 * radius and chevron, so every card on Home opens the same way.
 */
const NextUpCard = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<'button'> & {
    action: string;
    recorded: boolean;
    status: string;
  }
>(function NextUpCard({ action, recorded, status, className, ...props }, ref) {
  return (
    <button
      aria-label={`${status}. ${current.title}. ${action}.`}
      className={cn(
        'relative mx-5 flex h-36 w-[calc(100%-40px)] cursor-pointer overflow-hidden rounded-[var(--radius-scale-md)] bg-surface-default text-start outline-none focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default active:opacity-70',
        className
      )}
      ref={ref}
      type='button'
      {...props}
    >
      <span className='relative z-10 flex w-[55%] min-w-0 flex-col justify-between p-4 pe-2'>
        <span className='flex flex-col gap-1'>
          <span className='truncate text-meta text-fg-secondary'>{status}</span>
          <span className='line-clamp-2 text-title text-fg-primary'>{current.title}</span>
        </span>
        <Chevron />
      </span>
      <CoverFace
        // Taller than square, so the tilted bottom edge still runs past the card's bottom at the
        // end corner, while the words at the cover's bottom start stay in view.
        className='absolute -end-3 -top-12 -bottom-1.5 aspect-auto w-48 -rotate-4 shadow-[0_8px_24px_-8px_rgb(0_0_0/0.4)]'
        eyebrow={chapter.name}
        groupSeed={chapter.book}
        heading={versesOf(current)}
        progress={recorded ? 1 : 0}
        seed={current.reference}
      />
    </button>
  );
});
