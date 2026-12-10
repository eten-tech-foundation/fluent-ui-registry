'use client';

import * as React from 'react';

import { DialogAction } from '@/components/prototype/mobile/dialog';
import {
  AvatarButton,
  CoverRing,
  NextHeader,
  NextScreen,
  SyncCloud,
} from '@/components/prototype/mobile/next-skin';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { cn } from '@/registry/web/lib/cn';
import { BookCover } from '@/registry/web/ui/cover';
import { toast } from '@/registry/web/ui/toaster';

import { books } from './data';

/** Calls `tick` every 100ms while `on`, like the recorder's level samples. */
export function useTicker(on: boolean, tick: () => void) {
  const latest = React.useRef(tick);
  React.useEffect(() => {
    latest.current = tick;
  });
  React.useEffect(() => {
    if (!on) return;
    const timer = setInterval(() => latest.current(), 100);
    return () => clearInterval(timer);
  }, [on]);
}

/** Send shows once every passage is recorded, and again after changes are requested (Q29). */
export function useCanSend() {
  const { state } = useProto();
  return state.recorded === true && (state.send === 'none' || state.send === 'changes');
}

/** The stage a cover's meta line shows for where the send is. */
export function useStageLabel() {
  const { state } = useProto();
  if (state.send === 'queued') return 'Waiting to send';
  if (state.send === 'sent') return 'Peer Check';
  if (state.send === 'changes') return 'Changes requested';
  return 'Draft';
}

/** A send queued offline goes through once the phone is back online. */
export function useQueuedSend() {
  const { state, setState } = useProto();
  const due = state.send === 'queued' && state.online === true;
  React.useEffect(() => {
    if (!due) return;
    const done = window.setTimeout(() => setState({ send: 'sent' }), 900);
    return () => window.clearTimeout(done);
  }, [due, setState]);
}

export interface HomeShellProps {
  person: { name: string; initials: string; chapters: number };
  /** Something that needs this person, above Books, like the app's Changes requested card. */
  attention?: React.ReactNode;
  /** Give it to open Mark's book page from its cover. */
  bookLink?: string;
  children?: React.ReactNode;
}

/**
 * After Fluent Mobile Next's Home: avatar and sync cloud, "My work", what needs me, Books, then
 * whatever follows (Next up on Joseph's phone).
 */
export function HomeShell({ person, attention, bookLink, children }: HomeShellProps) {
  const header = (
    <NextHeader>
      <AvatarButton initials={person.initials} label={`${person.name}. Accounts`} />
      <SyncCloud />
    </NextHeader>
  );
  return (
    <NextScreen header={header}>
      <div className='flex flex-col gap-1 px-5 pt-4 pb-2'>
        <h1 className='text-heading text-fg-primary'>My work</h1>
        <p className='text-meta text-fg-secondary'>{person.chapters} chapters</p>
      </div>
      {attention ? <div className='flex flex-col gap-3 px-5 pt-5'>{attention}</div> : null}
      <Books link={bookLink} />
      {children}
    </NextScreen>
  );
}

/** Home's Books: two across, each with its milestone and counts under the cover. */
export function Books({ link }: { link?: string }) {
  return (
    <section>
      <h2 className='px-5 pt-6 pb-3 text-title text-fg-primary'>Books</h2>
      <div className='flex flex-wrap justify-between gap-y-5 px-5'>
        {books.map(book => {
          const content = (
            <>
              <BookCover
                badge={<CoverRing value={book.recorded} />}
                eyebrow='Book'
                groupSeed={book.name}
                heading={book.name}
                progress={book.recorded}
                seed={`${book.name}:book`}
              />
              <span className='truncate text-meta text-fg-secondary'>{book.milestone}</span>
              <span className='text-meta text-fg-secondary'>{book.counts}</span>
            </>
          );
          const className = 'flex w-[47%] flex-col gap-1 text-start';
          return link && book.linked ? (
            <ProtoLink key={book.name} link={link}>
              <button
                aria-label={`${book.name}, ${book.milestone}, ${book.counts}. Open book page.`}
                className={cn(
                  className,
                  'cursor-pointer rounded-[8px] outline-none focus-visible:ring-2 focus-visible:ring-tone-ink active:opacity-70'
                )}
                type='button'
              >
                {content}
              </button>
            </ProtoLink>
          ) : (
            <div className={className} key={book.name}>
              {content}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Fluent Mobile's send confirm. Online it reaches Ravi; offline it waits in the queue. */
export function SendDialog({ link }: { link: string }) {
  const { state, setState, back } = useProto();
  const online = state.online === true;
  return (
    <>
      <ProtoLink link={link} when={online}>
        <DialogAction
          onClick={() => {
            setState({ send: online ? 'sent' : 'queued' });
            if (online) toast.info('Sent. This is Ravi’s phone now.');
            else back();
          }}
        >
          Send
        </DialogAction>
      </ProtoLink>
      <DialogAction quiet onClick={back}>
        Cancel
      </DialogAction>
    </>
  );
}

/** A send that's waiting on the server, or that the server has, in place of Send. */
export function SendStatus({ className }: { className?: string }) {
  const { state } = useProto();
  const status =
    state.send === 'queued'
      ? {
          title: 'Waiting to send to Peer Check',
          line: 'Saved on this phone. The server doesn’t have it yet.',
        }
      : state.send === 'sent'
        ? { title: 'Sent to Peer Check', line: 'The server has it.' }
        : null;
  if (!status) return null;
  return (
    <p className={cn('flex flex-col gap-0.5 rounded-[16px] bg-surface-default p-4', className)}>
      <span className='text-body text-fg-primary'>{status.title}</span>
      <span className='text-meta text-fg-secondary'>{status.line}</span>
    </p>
  );
}
