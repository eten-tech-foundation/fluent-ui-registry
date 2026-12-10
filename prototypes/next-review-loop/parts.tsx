'use client';

import { CaretRightIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { cn } from '@/registry/web/lib/cn';
import { Avatar, AvatarFallback } from '@/registry/web/ui/avatar';
import { Button } from '@/registry/web/ui/button';
import { BookCover } from '@/registry/web/ui/cover';
import { DialogFooter } from '@/registry/web/ui/dialog';
import { toast } from '@/registry/web/ui/toaster';

import { books, project } from './data';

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

/** After Fluent Mobile Next's Home header: the account, then "My work". */
export function HomeHeader({ initials, name }: { initials: string; name: string }) {
  return (
    <header className='flex shrink-0 items-center gap-3 px-5 pt-4 pb-3'>
      <Avatar aria-label={name} size='lg'>
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>
      <div className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate text-meta text-fg-secondary'>{project.name}</span>
        <h1 className='truncate text-heading'>My work</h1>
      </div>
    </header>
  );
}

/** Books on Home. Give `link` to open Mark's book page. */
export function Books({ link }: { link?: string }) {
  return (
    <section className='flex flex-col gap-3'>
      <h2 className='text-overline text-fg-secondary'>Your books</h2>
      <div className='grid grid-cols-3 gap-3'>
        {books.map(book => {
          const cover = (
            <BookCover
              eyebrow='Book'
              heading={book.name}
              progress={book.progress}
              seed={book.seed}
            />
          );
          return link && book.linked ? (
            <ProtoLink key={book.name} link={link}>
              <button
                aria-label={book.name}
                className='cursor-pointer rounded-card text-start focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:outline-none'
                type='button'
              >
                {cover}
              </button>
            </ProtoLink>
          ) : (
            <div key={book.name}>{cover}</div>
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
    <DialogFooter>
      <Button variant='ghost' onClick={back}>
        Cancel
      </Button>
      <ProtoLink link={link} when={online}>
        <Button
          onClick={() => {
            setState({ send: online ? 'sent' : 'queued' });
            if (online) toast.info('Sent. This is Ravi’s phone now.');
            else back();
          }}
        >
          Send
        </Button>
      </ProtoLink>
    </DialogFooter>
  );
}

/** A send that's waiting on the server, or that the server has, in place of Send. */
export function SendStatus({ className }: { className?: string }) {
  const { state } = useProto();
  if (state.send === 'queued') {
    return (
      <p className={cn('flex flex-col rounded-box bg-surface-highlight px-4 py-3', className)}>
        <span className='text-label'>Waiting to send to Peer Check</span>
        <span className='text-body-sm text-fg-secondary'>
          Saved on this phone. The server doesn’t have it yet.
        </span>
      </p>
    );
  }
  if (state.send === 'sent') {
    return (
      <p className={cn('flex flex-col rounded-box bg-surface-highlight px-4 py-3', className)}>
        <span className='text-label'>Sent to Peer Check</span>
        <span className='text-body-sm text-fg-secondary'>The server has it.</span>
      </p>
    );
  }
  return null;
}

/** After Fluent Mobile's ListRow: a title, a line under it, and a chevron when it opens something. */
export const ListRow = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<'button'> & { title: string; subtitle?: string }
>(function ListRow({ title, subtitle, className, ...props }, ref) {
  return (
    <button
      className={cn(
        'flex w-full cursor-pointer items-center gap-3 rounded-box px-1 py-3 text-start hover:bg-surface-default focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:outline-none',
        className
      )}
      ref={ref}
      type='button'
      {...props}
    >
      <span className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate text-label'>{title}</span>
        {subtitle ? <span className='text-body-sm text-fg-secondary'>{subtitle}</span> : null}
      </span>
      <CaretRightIcon className='size-5 shrink-0 text-fg-secondary rtl:-scale-x-100' />
    </button>
  );
});
