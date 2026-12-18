'use client';

import { ChatsCircleIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { DialogAction } from '@/components/prototype/mobile/dialog';
import {
  AvatarButton,
  NextHeader,
  NextScreen,
  SyncCloud,
} from '@/components/prototype/mobile/next-skin';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { cn } from '@/registry/web/lib/cn';
import { countFills, phaseOf, stageOfAny } from '@/registry/web/lib/workflow';
import { BookCover } from '@/registry/web/ui/cover';
import { IconButton } from '@/registry/web/ui/icon-button';
import { StageRing } from '@/registry/web/ui/stage-ring';
import { toast } from '@/registry/web/ui/toaster';

import { books } from './data';

export interface PeerCheckButtonProps extends Omit<
  React.ComponentPropsWithoutRef<typeof IconButton>,
  'children' | 'variant' | 'size'
> {
  label: string;
  text: string;
}

/**
 * Anything that moves a chapter into Peer Check or works in it, like Send to peers on the book page
 * and Review on a peer checker's passage. One look for both: Peer Check's phase action color (the
 * tint on paper, the solid amber with dark ink on canvas and accent) and the chat icon, which says
 * "peers" where a stage ring wouldn't. The icon sits 12px in on every side, centred in the pill's round end.
 */
export const PeerCheckButton = React.forwardRef<HTMLButtonElement, PeerCheckButtonProps>(
  function PeerCheckButton({ className, style, ...props }, ref) {
    return (
      <IconButton
        className={cn('pr-5 pl-3', className)}
        data-phase={phaseOf('peer_check')}
        data-stage={stageOfAny('peer_check')}
        ref={ref}
        size='xl'
        style={
          {
            '--tone-tint': 'var(--phase-solid)',
            '--tone-ink': 'var(--phase-on-solid)',
            ...style,
          } as React.CSSProperties
        }
        variant='soft'
        {...props}
      >
        <ChatsCircleIcon weight='fill' />
      </IconButton>
    );
  }
);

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
  person: { name: string; chapters: number };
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
      <AvatarButton name={person.name} label={`${person.name}. Accounts`} />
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
      {children}
      {/* Books close Home: first what needs you, then what's next, then everything. */}
      <Books link={bookLink} person={person.name} />
    </NextScreen>
  );
}

/**
 * Home's Books: two across. Under a cover, only how many chapters are yours, and nothing when none
 * are: the ring says how far the book is, and the milestone is the same for most books.
 */
/**
 * A cover's ring, as Figma draws a passage through its states: one segment per verse (a book: per
 * chapter; past 12, one arc), in the cover's text colour, with no words. A pericope fills in one
 * take, stays full while it waits to send and while it's in peer check, and shows the check only
 * once it's peer checked. The passage row carries the words.
 */
export function TileRing({
  done,
  total,
  checked = false,
}: {
  done: number;
  total: number;
  checked?: boolean;
}) {
  return total > 12 ? (
    <StageRing complete={checked} value={total > 0 ? done / total : 0} />
  ) : (
    <StageRing complete={checked} fills={countFills(done, total)} />
  );
}

export function Books({ link, person }: { link?: string; person: string }) {
  return (
    <section>
      <h2 className='px-5 pt-6 pb-3 text-title text-fg-primary'>Books</h2>
      <div className='flex flex-wrap justify-between gap-y-5 px-5'>
        {books.map(book => {
          const yours = book.yours[person];
          const content = (
            <>
              <BookCover
                badge={
                  <TileRing
                    checked={book.peerChecked === true}
                    done={Math.round(book.recorded * book.chapters)}
                    total={book.chapters}
                  />
                }
                groupSeed={book.name}
                heading={book.name}
                meta={yours ? `${yours} yours` : undefined}
                progress={book.recorded}
                seed={`${book.name}:book`}
              />
            </>
          );
          const className = 'flex w-[47%] flex-col gap-1 text-start';
          return link && book.linked ? (
            <ProtoLink key={book.name} link={link}>
              <button
                aria-label={`${book.name}${yours ? `, ${yours} yours` : ''}. Open book page.`}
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
            setState({ send: online ? 'sent' : 'queued', newOfficial: 0 });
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
